import type { FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
    const today: Date = new Date();
    const formattedDate = `${today.getFullYear()}${(`0${today.getMonth() + 1}`).slice(-2)}${(`0${today.getDate() + 1}`).slice(-2)}T${(`0${today.getHours()}`).slice(-2)}:${(`0${today.getMinutes()}`).slice(-2)}`;
    const eventName = `Test Event ${formattedDate}`;
    const eventLocator = eventName.replace(/\s+/g, '_').toUpperCase();
    process.env.EventName = eventName;
    // Or a more complicated data structure as JSON:
    process.env.EventNameLocator = eventLocator;
    process.env.USERNAME = 'jim';
    process.env.PASSWORD = '123qwe';
}

export default globalSetup;