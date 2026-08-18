import nodemailer from 'nodemailer';
import {env} from '../config/env.js';

let transporter:ReturnType<typeof nodemailer.createTransport>|undefined;
function mailer(){
  if(!env.SMTP_HOST||!env.SMTP_USER||!env.SMTP_PASS)return undefined;
  transporter??=nodemailer.createTransport({host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_SECURE,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS}});
  return transporter;
}
export async function sendPasswordResetEmail(to:string,token:string){
  const resetUrl=`${env.APP_URL.replace(/\/$/,'')}/reset-password?token=${encodeURIComponent(token)}`;
  const transport=mailer();
  if(!transport)return {delivered:false,resetUrl};
  await transport.sendMail({from:env.SMTP_FROM,to,subject:'Reset your Construction ERP password',text:`A password reset was requested for your Construction ERP account. Open this link within 30 minutes: ${resetUrl}\n\nIf you did not request this, ignore this email.`,html:`<p>A password reset was requested for your Construction ERP account.</p><p><a href=\"${resetUrl}\">Reset password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`});
  return {delivered:true,resetUrl};
}
