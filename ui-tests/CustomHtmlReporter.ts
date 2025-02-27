import { Reporter } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';
import { TestConfig } from './tests/shared/test-config';
import { AuthType, WebDAVClient, createClient } from "webdav";
import axios, { isCancel, AxiosError } from 'axios';
import { url } from 'inspector';

class CustomHtmlReporter implements Reporter {

  client!: WebDAVClient;
  TeamsDevOpsTabUrl: string = 'https://teams.microsoft.com/l/channel/19%3Ad6133804f7554ed2b1cfaf7cb604114c%40thread.tacv2/tab%3A%3A74626ccf-53c3-47d8-9806-ebeac15712d5?context=%7B%22channelId%22%3A%2219%3Ad6133804f7554ed2b1cfaf7cb604114c%40thread.tacv2%22%7D&tenantId=437a35f6-eff3-4ae9-9617-6bba9ad3806d';
  webhookurl: string = 'https://regevent.webhook.office.com/webhookb2/ec1ee52a-8dac-4f7f-9440-0fb0f18f531e@437a35f6-eff3-4ae9-9617-6bba9ad3806d/IncomingWebhook/dcfaec7642f347a681fc3b19765bd791/40dc17b1-45f6-4375-be7a-1ddd3f92aac6';
  rootUrl: string = 'https://devreports.customreg.net';
  htmlFile: string = 'playwright-report/index.html';
  dataFolder: string = 'playwright-report/data';

  summaryJson: string = ""; // = JSON.parse(rawdata);
  username: string = ""; // = 'devreports';
  password: string = ""; // = '77.Report.77';

  eventname: string = ""; // = config.eventName;
  safecssname: string = ""; // = config.eventSafeCssName;
  eventfolder: string = "";

  reportPath: string = "";
  remotePath: string = "";

  finalReportUrl: string = "";

  doUploadAndNotify: boolean = false;

  printsToStdio(): boolean {
    return false;
  }

  async onEnd(result: any) {
    console.log('CustomHtmlReporter async onEnd');
    await this.DoReporting();

    console.log('CustomHtmlReporter finished');
  }

  async setupClient() {
    // setup webdav client
    this.client = createClient(
      this.rootUrl,
      {
        authType: AuthType.Password,
        username: this.username,
        password: this.password
      }
    );
    console.log('CustomHtmlReporter client setup');
    const directoryItems = await this.client.getDirectoryContents("/");
    if (directoryItems) {
      console.log('Webdav client setup successful [getDirectoryContents success]');
    } else {
      console.log('Webdav client setup failed');
      throw new Error('Webdav client setup failed [getDirectoryContents failed]');
    }
  }

  async loadFiles() {

    // load test-config.json
    let config: TestConfig = new TestConfig();
    
    let rawdata = fs.readFileSync('test-config.json', 'utf8');
    config = JSON.parse(rawdata);

    // load the summary.json file
    rawdata = fs.readFileSync('summary.json', 'utf8');
    let summaryJson = JSON.parse(rawdata);

    // webdav and paths
    this.username = 'devreports';
    this.password = '77.Report.77';
    this.htmlFile = 'playwright-report/index.html';
    this.dataFolder = 'playwright-report/data';
    this.eventname = config.eventName;
    this.safecssname = config.eventSafeCssName;
    this.eventfolder = this.eventname.replace(/[^a-zA-Z0-9]/g, '-');

    if (!(summaryJson.interrupted.length > 0)) {
      this.doUploadAndNotify = true;
    }

    console.log('CustomHtmlReporter files loaded');
  }

  async msToHMS(ms: number) {
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secondsRemaining = seconds % 60;

    return `${hours}h ${minutes}m ${secondsRemaining}s`;
  }

  async DoReporting(this: any) {
    // await new Promise(resolve => setTimeout(resolve, 5000)); // simulate activity

    console.log('CustomHtmlReporter DoReporting');
    if (!fs.existsSync('test-config.json')){

      console.log('test-config.json not found, nothing to do');
      return;
    }
    await this.loadFiles();
    if (!this.doUploadAndNotify) {
      return;
    }
    await this.setupClient();

    if (this.client) {

      this.remotePath = this.reportPath;

      await this.ensureRemotePathAvailable();

      this.finalReportUrl = this.rootUrl + this.reportPath + 'index.html';

      await this.uploadHtmlFile();
      await this.uploadReportDataFiles();
      await this.notifyTeams();

    }
    else {
      console.log('client not setup');
    };

    console.log('CustomHtmlReporter DoReporting finished');

  }

  async ensureRemotePathAvailable(remoteFolder: string) {
    this.reportPath = '/playwright/reports/' + this.eventfolder + '/';
    // console.log('reportPath: ' + this.reportPath);
    if (this.client) {
      console.log('checking if ' + this.reportPath + ' exists');
      let folderexists = true;
      await this.client.exists(this.reportPath).then((res) => {
        folderexists = res;
      })
        .catch((error: AxiosError) => {
          console.log('catch: ' + error);
        });
      let counter = 1;
      while (folderexists) {
        let paddedCounter = counter.toString().padStart(5, '0');
        this.reportPath = '/playwright/reports/' + this.safecssname + '-' + paddedCounter + '/';
        await this.client.exists(this.reportPath).then((res) => {
          folderexists = res;
        });
        if (folderexists) {
          // console.log('path not available, incrementing counter, trying ' + this.reportPath);
          counter++;
        }
      }
      console.log('path available: ' + this.reportPath + '. Creating directory');
      await this.client.createDirectory(this.reportPath);

    }
    else {
      console.log('client not setup');
      throw new Error('client not setup');
    }
  }

  async uploadHtmlFile() {

    let _homelink = `<div class="htmlreport vbox px-4 pb-1" style="color: var(--color-fg-default);font-size: 14px;font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif,'Apple Color Emoji','Segoe UI Emoji';-webkit-font-smoothing: antialiased;"><a href="/playwright/reports">Reports</a></div>`;

    let fileString = fs.readFileSync(this.htmlFile, 'utf8');
    fileString = fileString.replace(/(<body[^>]*>)/i, `$1${_homelink}`);
    await this.client.putFileContents(this.reportPath + 'index.html', fileString);
  }

  async uploadReportDataFiles() {
    let datafolder = this.reportPath + 'data/';
    if (!fs.existsSync(this.dataFolder)) {
      return;
    }
    // console.log('datafolder: ' + datafolder);
    await this.client.createDirectory(datafolder).then(() => {
    }).catch((error: AxiosError) => {
      console.log('Error creating directory: ' + error);
    });

    let datafiles = fs.readdirSync(this.dataFolder);

    for (let x = 0; x < datafiles.length; x++) {
      const filename = datafiles[x];
      const dataFilePath = path.join(this.dataFolder, filename);
      let fileBuffer = fs.readFileSync(dataFilePath);
      // console.log('uploading ' + filename);
      await this.client.putFileContents(datafolder + filename, fileBuffer, { overwrite: false });
    }
  }

  async notifyTeams() {
    // our teams devops webhook url
    // https://regevent.webhook.office.com/webhookb2/ec1ee52a-8dac-4f7f-9440-0fb0f18f531e@437a35f6-eff3-4ae9-9617-6bba9ad3806d/IncomingWebhook/bbea60a124a943b39ee6357edb86b9b1/40dc17b1-45f6-4375-be7a-1ddd3f92aac6

    console.log('Posting to teams');
    // load the summary.json file
    let rawdata = fs.readFileSync('summary.json', 'utf8');
    let summaryJson = JSON.parse(rawdata);

    let _duration = await this.msToHMS(summaryJson.durationInMS);
    let color = "green";
    if (summaryJson.status === "failed") {
      color = "red";
    }
    if (summaryJson.interrupted.length > 0) {
      color = "orange";
    }


    
    let runnerInfo = `USERNAME: ${process.env.USERNAME}&#9RUNNER:${process.env.COMPUTERNAME}`;

    let message = `<h2>Test Result: <span style="color: ${color};">${summaryJson.status.toUpperCase()}</span></h2>
      <em>Test Event: <span style="color: ${color};">${this.eventname}</span></em><br>
      <br>
      <div>
        <a href="${this.TeamsDevOpsTabUrl}" target="_blank">Open Tab</a>
      </div>
      <div>
        <a href="${this.finalReportUrl}" target="_blank">Open Results ( ${this.finalReportUrl} )</a>
      </div>
      <br>
      <div style="width:50%; margin-left:auto; margin-right:auto;">
            <table style="border-collapse:collapse; border; 0;">
            <tr>
            <td style="width:50%; border:0;">Duration</td>
            <td style="width:50%; border:0;">${_duration}</td>
            </tr>
            <tr>
            <td style="width:50%; border:0;">Passed</td>
            <td style="width:50%; border:0;">${summaryJson.passed.length}</td> 
            </tr>
            <tr>
            <td style="width:50%; border:0;">Failed</td>
            <td style="width:50%; border:0;">${summaryJson.failed.length}</td>
            </tr>
            <tr>
            <td style="width:50%; border:0;">Skipped</td>
            <td style="width:50%; border:0;">${summaryJson.skipped.length}</td>
            </tr>
            </table>
        </div>
        <p><sup>${runnerInfo}</sup></p>`;

    // console.log('Message: ' + message); 
    //use axios to post message to ms teams webhook
    // console.log('sending...');
    await axios.post(this.webhookurl, { 'text': message }, {
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        console.log(`Message sent successfully!`);
      })
      .catch((error: AxiosError) => {
        console.log('Error sending: ' + error);
      });

  }
}

export default CustomHtmlReporter;
