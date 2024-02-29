import { ses } from '../config/aws-config'; // Adjust the import path as necessary

export const sendEmail = async (to, subject, body) => {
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
        Text: {
          Data: body,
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
