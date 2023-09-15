let definition = JSON.stringify({
    info: {
        title: '{EVENT_NAME} Visa Letter',
        author: 'CustomReg'
    },
    images: {
        logo: 'data:image/png;base64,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'
    },
    defaultStyle: {
        fontSize: 12
    },
    styles: {
        detailsTable: {
            margin: [100, 60, 100, 40]
        },
        detailsTableLabel: {
            color: 'black',
            alignment: 'right'
        },
        detailsTableText: {
            bold: true,
        },
        paragraph: {
            margin: [0, 0, 0, 15]
        },
        signature: {
            margin: [0, 15],
            bold: true
        }
    },
    content: [
        {
            image: 'logo',
            width: 200
        },
        {
            style: 'detailsTable',
            table: {
                headerRows: 1,
                body: [
                    [{ text: 'Name:', style: 'detailsTableLabel' }, { text: '{FIRST_NAME} {LAST_NAME}', style: 'detailsTableText' }],
                    [{ text: 'Title:', style: 'detailsTableLabel' }, { text: '{TITLE}', style: 'detailsTableText' }],
                    [{ text: 'Company:', style: 'detailsTableLabel' }, { text: '{COMPANY_NAME}', style: 'detailsTableText' }],
                    [{ text: 'Address:', style: 'detailsTableLabel' }, { text: '{ADDRESS}', style: 'detailsTableText' }],
                    [{ text: 'Phone:', style: 'detailsTableLabel' }, { text: '{PHONE_NUMBER}', style: 'detailsTableText' }],
                    [{ text: 'Confirmation Number:', style: 'detailsTableLabel' }, { text: '{CONFIRMATION_NUMBER}', style: 'detailsTableText' }],
                    [{ text: 'Guests:', style: 'detailsTableLabel' }, { text: '{GUESTS}', style: 'detailsTableText' }]
                ]
            },
            layout: 'noBorders'
        },
        {
            text: '{EVENT_NAME} is a conference that is being held in the United States of America from [STARTDATE] to [ENDDATE].  The conference is being held by [ORGNAME].  {FIRST_NAME} is currently registered and paid in full to attend.',
            style: 'paragraph'
        },
        {
            text: 'Visitors are responsible for all costs associated with the required travel documents. We encourage the attendee to contact their local embassy or consulate for information on obtaining the appropriate travel documents for entry into the United States.',
            style: 'paragraph'
        },
        {
            text: '{EVENT_NAME} does not assume any financial, legal, or other type of responsibility for any person during their attendance at this event. ',
            style: 'paragraph'
        },
        {
            text: 'Please let me know if our team can provide further assistance in order to attend this program.',
            style: 'paragraph'
        },
        'Sincerely,',
        '[VISA CONTACT PERSON NAME]',
        'Registration Manager',
        '[VISA CONTACT EMAIL]',
        {
            text: '*This is a computer-generated letter and does not require any signature',
            style: 'signature'
        }
    ],
});

export default definition;
