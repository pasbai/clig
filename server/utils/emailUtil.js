// emailUtil.js using AWS SDK v3
import { SendEmailCommand } from '@aws-sdk/client-ses';
import { sesClient } from '../config/awsConfig'; // Adjust the import path as needed

export const sendEmail = async (to, subject, htmlBody) => {
  const params = {
    Source: process.env.EMAIL_FROM, // Ensure this is set in your .env and verified in SES
    Destination: { ToAddresses: [to] },
    Message: {
      Subject: { Data: subject },
      Body: { Html: { Data: htmlBody } },
    },
  };

  const command = new SendEmailCommand(params);

  try {
    const data = await sesClient.send(command);
    console.log('Email sent:', data);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};
