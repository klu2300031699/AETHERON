import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  return (
    <div className="privacy-page">
      <section className="privacy-hero">
        <h1 className="privacy-main-title">Privacy Policy</h1>
        <p className="privacy-intro-text">
          At TeachyTechie, we are committed to protecting your privacy and ensuring the security of your personal information. 
          This Privacy Policy explains how we collect, use, disclose, and safeguard your data when you use our platform. 
          Please read this policy carefully to understand our practices regarding your personal data.
        </p>
      </section>

      <section className="privacy-content">
        <div className="privacy-layout">
          <div className="privacy-main">
            
            <div className="privacy-section">
              <h2>1. Information We Collect</h2>
              <p>
                We collect information that you provide directly to us when you create an account, enroll in courses, 
                or interact with our platform. This includes:
              </p>
              <ul>
                <li><strong>Personal Information:</strong> Name, email address, phone number, and profile information</li>
                <li><strong>Account Credentials:</strong> Username, password, and security preferences</li>
                <li><strong>Payment Information:</strong> Billing details, payment method information (processed securely through third-party providers)</li>
                <li><strong>Learning Data:</strong> Course enrollment, progress, quiz results, certificates earned, and learning preferences</li>
                <li><strong>Communication Data:</strong> Messages, comments, forum posts, and feedback you provide</li>
              </ul>
              <p>
                We also automatically collect certain information when you access our platform, including IP address, 
                browser type, device information, operating system, pages visited, time spent on pages, and referring URLs.
              </p>
            </div>

            <div className="privacy-section">
              <h2>2. How We Use Your Information</h2>
              <p>We use the information we collect for the following purposes:</p>
              <ul>
                <li><strong>Service Delivery:</strong> To provide, maintain, and improve our educational services and platform functionality</li>
                <li><strong>Personalization:</strong> To customize your learning experience, recommend relevant courses, and track your progress</li>
                <li><strong>Communication:</strong> To send course updates, notifications, newsletters, and respond to your inquiries</li>
                <li><strong>Payment Processing:</strong> To process transactions, issue invoices, and manage your subscription or purchases</li>
                <li><strong>Analytics:</strong> To understand user behavior, improve our content, and optimize platform performance</li>
                <li><strong>Security:</strong> To detect, prevent, and address technical issues, fraud, or unauthorized access</li>
                <li><strong>Legal Compliance:</strong> To comply with legal obligations, resolve disputes, and enforce our agreements</li>
              </ul>
            </div>

            <div className="privacy-section">
              <h2>3. Cookies and Tracking Technologies</h2>
              <p>
                We use cookies, web beacons, and similar tracking technologies to enhance your experience on our platform. 
                Cookies are small data files stored on your device that help us remember your preferences, analyze site traffic, 
                and provide personalized content.
              </p>
              <p>Types of cookies we use:</p>
              <ul>
                <li><strong>Essential Cookies:</strong> Required for basic platform functionality, such as login sessions and security features</li>
                <li><strong>Performance Cookies:</strong> Help us understand how visitors interact with our platform by collecting analytics data</li>
                <li><strong>Functional Cookies:</strong> Remember your preferences and settings for an enhanced user experience</li>
                <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements and track campaign effectiveness</li>
              </ul>
              <p>
                You can control cookie preferences through your browser settings. Note that disabling certain cookies may 
                affect platform functionality and your user experience.
              </p>
            </div>

            <div className="privacy-section">
              <h2>4. How We Share Your Information</h2>
              <p>
                We do not sell, rent, or trade your personal information to third parties. We may share your information 
                in the following circumstances:
              </p>
              <ul>
                <li><strong>Service Providers:</strong> With trusted third-party vendors who assist in operating our platform, processing payments, sending emails, or providing analytics (under strict confidentiality agreements)</li>
                <li><strong>Instructors:</strong> Course creators may access aggregated learner data and progress information to improve course quality</li>
                <li><strong>Legal Requirements:</strong> When required by law, court order, or governmental authority, or to protect our rights and safety</li>
                <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets, your information may be transferred to the acquiring entity</li>
                <li><strong>With Your Consent:</strong> We may share information for any other purpose with your explicit consent</li>
              </ul>
            </div>

            <div className="privacy-section">
              <h2>5. Data Security</h2>
              <p>
                We implement industry-standard security measures to protect your personal information from unauthorized access, 
                alteration, disclosure, or destruction. Our security practices include:
              </p>
              <ul>
                <li>Encryption of data in transit using SSL/TLS protocols</li>
                <li>Secure storage of sensitive information with encryption at rest</li>
                <li>Regular security audits and vulnerability assessments</li>
                <li>Access controls and authentication mechanisms for our systems</li>
                <li>Employee training on data protection and privacy best practices</li>
              </ul>
              <p>
                While we strive to protect your personal data, no method of transmission over the internet or electronic 
                storage is 100% secure. We cannot guarantee absolute security but will notify you promptly of any data 
                breaches as required by law.
              </p>
            </div>

            <div className="privacy-section">
              <h2>6. Your Rights and Choices</h2>
              <p>
                You have certain rights regarding your personal information. Depending on your location, these rights may include:
              </p>
              <ul>
                <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                <li><strong>Correction:</strong> Update or correct inaccurate or incomplete information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal data (subject to legal retention requirements)</li>
                <li><strong>Data Portability:</strong> Receive your data in a structured, machine-readable format</li>
                <li><strong>Objection:</strong> Object to processing of your personal information for certain purposes</li>
                <li><strong>Restriction:</strong> Request limitation on how we use your data</li>
                <li><strong>Withdraw Consent:</strong> Revoke consent for data processing where applicable</li>
              </ul>
              <p>
                To exercise these rights, please contact us at privacy@teachytechie.com. We will respond to your request 
                within 30 days. You also have the right to lodge a complaint with a data protection authority.
              </p>
            </div>

            <div className="privacy-section">
              <h2>7. Data Retention</h2>
              <p>
                We retain your personal information for as long as necessary to fulfill the purposes outlined in this 
                Privacy Policy, unless a longer retention period is required or permitted by law. When determining 
                retention periods, we consider:
              </p>
              <ul>
                <li>The nature and sensitivity of the information</li>
                <li>The purposes for which we process the data</li>
                <li>Legal, regulatory, tax, and accounting requirements</li>
                <li>Our legitimate business interests</li>
              </ul>
              <p>
                After the retention period expires, we will securely delete or anonymize your personal information. 
                Course completion records and certificates may be retained longer for verification purposes.
              </p>
            </div>

            <div className="privacy-section">
              <h2>8. Children's Privacy</h2>
              <p>
                Our platform is not intended for children under the age of 13. We do not knowingly collect personal 
                information from children under 13 without verifiable parental consent. If you are a parent or guardian 
                and believe your child has provided personal information to us, please contact us immediately at 
                privacy@teachytechie.com, and we will take steps to remove such information from our systems.
              </p>
              <p>
                For users between 13 and 18 years old, we recommend parental guidance and supervision when using our platform. 
                Parents can help ensure their children understand privacy practices and online safety.
              </p>
            </div>

            <div className="privacy-section">
              <h2>9. International Data Transfers</h2>
              <p>
                Your information may be transferred to, stored, and processed in countries other than your country of 
                residence. These countries may have different data protection laws. When we transfer your data internationally, 
                we ensure appropriate safeguards are in place, such as:
              </p>
              <ul>
                <li>Standard contractual clauses approved by regulatory authorities</li>
                <li>Data processing agreements with third-party providers</li>
                <li>Compliance with applicable data protection frameworks</li>
                <li>Adequate security measures during data transfer</li>
              </ul>
            </div>

            <div className="privacy-section">
              <h2>10. Third-Party Links and Services</h2>
              <p>
                Our platform may contain links to third-party websites, applications, or services that are not operated 
                by us. We are not responsible for the privacy practices of these third parties. We encourage you to review 
                the privacy policies of any third-party sites or services before providing your personal information.
              </p>
              <p>
                We may integrate with third-party services such as payment processors, video hosting platforms, and analytics 
                providers. These services operate under their own privacy policies and data practices.
              </p>
            </div>

            <div className="privacy-section">
              <h2>11. Changes to This Privacy Policy</h2>
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our practices, technology, 
                legal requirements, or other factors. We will notify you of any material changes by:
              </p>
              <ul>
                <li>Posting the updated policy on our website with a revised "Last Updated" date</li>
                <li>Sending an email notification to registered users</li>
                <li>Displaying a prominent notice on our platform</li>
              </ul>
              <p>
                Your continued use of our services after the changes take effect constitutes acceptance of the updated 
                Privacy Policy. We encourage you to review this policy periodically.
              </p>
            </div>

            <div className="privacy-section">
              <h2>12. Contact Us</h2>
              <p>
                If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, 
                please contact us:
              </p>
              <div className="contact-info">
                <p><strong>Email:</strong> privacy@teachytechie.com</p>
                <p><strong>Support:</strong> support@teachytechie.com</p>
                <p><strong>Address:</strong> TeachyTechie, Inc., 123 Learning Street, Tech Valley, CA 94000, United States</p>
                <p><strong>Phone:</strong> +1 (555) 123-4567</p>
              </div>
              <p className="last-updated">
                <strong>Last Updated:</strong> January 7, 2026
              </p>
            </div>

          </div>

          <aside className="privacy-sidebar">
            <div className="sidebar-sticky">
              <h3>In Simple Terms,</h3>
              <div className="sidebar-content">
                <p>We collect your name, email, and learning activity to provide our services.</p>
                
                <p>We use your data to personalize courses, track progress, and improve your experience.</p>
                
                <p>Cookies help us remember your preferences and make the platform work better.</p>
                
                <p>We never sell your data. We only share it with trusted partners who help run our platform.</p>
                
                <p>Your data is encrypted and protected with industry-standard security measures.</p>
                
                <p>You can access, update, or delete your personal information anytime by contacting us.</p>
                
                <p>We keep your data as long as needed for educational purposes and legal requirements.</p>
                
                <p>Users must be 13 or older. Parental consent required for minors.</p>
                
                <p>Your data may be stored in different countries with appropriate protections.</p>
                
                <p>Third-party links have their own privacy policies—check them out before sharing info.</p>
                
                <p>We'll notify you if we make major changes to this policy.</p>
                
                <p>Questions? Email us at privacy@teachytechie.com anytime!</p>
              </div>
            </div>
          </aside>

        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
