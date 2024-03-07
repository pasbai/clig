import { ses } from '../config/awsConfig';

export const sendEmail = async (to, subject, htmlBody) => {
    const params = {
        Source: process.env.EMAIL_FROM, // Your verified SES email address
        Destination: {
            ToAddresses: [to], // Array of recipients email addresses
        },
        Message: {
            Subject: {
                Data: subject,
                Charset: 'UTF-8',
            },
            Body: {
                Html: { // This part changes to send HTML content
                    Data: htmlBody,
                    Charset: 'UTF-8',
                },
            },
        },
    };

    try {
        const data = await ses.sendEmail(params).promise();
        console.log('Email sent:', data);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};
