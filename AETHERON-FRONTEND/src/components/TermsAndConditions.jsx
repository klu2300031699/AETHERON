import './TermsAndConditions.css';

const TermsAndConditions = () => {
  return (
    <div className="terms-page">
      <div className="terms-hero">
        <div className="container">
          <h1 className="terms-main-title">Terms of Service</h1>
          <p className="terms-intro-text">
            The following document outlines the terms of use of the TeachyTechie website.
            Before using any of the TeachyTechie services, you are required to read, understand,
            and agree to these terms. The column on the right provides a short
            explanation of the terms of use and is not legally binding.
          </p>
        </div>
      </div>

      <div className="terms-content">
        <div className="container">
          <div className="terms-layout">
            {/* Main Content */}
            <div className="terms-main">
              <section className="terms-section">
                <h2>Description of Service</h2>
                <p>
                  TeachyTechie, Inc. ("TeachyTechie", "we", "us" or "our") provides a platform via its website, messenger service and apps 
                  (the "Site") to a community of registered users ("users" or "you") to engage in a variety of activities, 
                  including to upload and display courses and video ("Visual Content") share comments, opinions and 
                  ideas, promote Visual Content collections, participate in contests and promotions, register for premium 
                  membership accounts ("Premium Accounts"), and license Visual Content to other users through our 
                  distributors (individually and collectively, the "Services"). The foregoing list of Services is not all-inclusive 
                  and additional Services may be offered by us from time to time. The following are the terms of use 
                  ("Terms") for using the Site and the Services.
                </p>
              </section>

              <section className="terms-section">
                <h2>Eligibility</h2>
                <p>
                  You must be at least 13 years of age to use the Services. If you are under 18 years of age (or the age of legal majority where you live), 
                  you may only use the Services under the supervision of a parent or legal guardian who agrees to be bound by these Terms. 
                  If you are a parent or legal guardian of a user under the age of 18 (or the age of legal majority), you agree to be fully responsible 
                  for the acts or omissions of such user in connection with our Services.
                </p>
              </section>

              <section className="terms-section">
                <h2>Your Account</h2>
                <p>
                  To access certain features of our Services, you will need to create an account. You agree to provide accurate, current, and complete 
                  information during the registration process and to update such information to keep it accurate, current, and complete.
                </p>
                <p>
                  You are responsible for safeguarding your password and for all activities that occur under your account. You agree not to disclose 
                  your password to any third party and to notify us immediately if you believe your password or account has been compromised.
                </p>
              </section>

              <section className="terms-section">
                <h2>User Content and Conduct</h2>
                <p>
                  You retain all ownership rights in any content you submit, post, or display on or through the Services ("User Content"). 
                  By submitting User Content, you grant TeachyTechie a worldwide, non-exclusive, royalty-free license to use, reproduce, 
                  modify, adapt, publish, translate, distribute, and display such content.
                </p>
                <p>
                  You agree not to upload, post, or transmit any User Content that:
                </p>
                <ul>
                  <li>Infringes any intellectual property or other proprietary rights</li>
                  <li>Contains unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, or otherwise objectionable material</li>
                  <li>Violates any applicable laws or regulations</li>
                  <li>Contains software viruses or any other computer code designed to interrupt, destroy, or limit functionality</li>
                </ul>
              </section>

              <section className="terms-section">
                <h2>Premium Accounts and Payment</h2>
                <p>
                  Certain features of the Services require a Premium Account subscription. Premium Account subscriptions are billed in advance on a 
                  monthly or annual basis and are non-refundable. You can cancel your subscription at any time, but you will not receive a refund 
                  for any unused portion of your subscription period.
                </p>
                <p>
                  We reserve the right to change our subscription fees at any time. Any fee changes will be communicated to you in advance and 
                  will take effect at the start of your next billing cycle.
                </p>
              </section>

              <section className="terms-section">
                <h2>Intellectual Property Rights</h2>
                <p>
                  The Services and all content provided through the Services (excluding User Content) are protected by copyright, trademark, 
                  and other intellectual property laws. You acknowledge that the Services contain proprietary and confidential information 
                  that is protected by applicable intellectual property and other laws.
                </p>
                <p>
                  TeachyTechie, the TeachyTechie logo, and other TeachyTechie marks are trademarks of TeachyTechie, Inc. You may not use 
                  these trademarks without our prior written permission.
                </p>
              </section>

              <section className="terms-section">
                <h2>Privacy</h2>
                <p>
                  Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your personal information. 
                  By using our Services, you agree to our collection and use of information as described in our Privacy Policy.
                </p>
              </section>

              <section className="terms-section">
                <h2>Termination</h2>
                <p>
                  We reserve the right to suspend or terminate your account and access to the Services at any time, with or without notice, 
                  for any reason, including if we believe you have violated these Terms.
                </p>
                <p>
                  Upon termination, your right to use the Services will immediately cease. All provisions of these Terms that by their nature 
                  should survive termination shall survive, including ownership provisions, warranty disclaimers, and limitations of liability.
                </p>
              </section>

              <section className="terms-section">
                <h2>Disclaimer of Warranties</h2>
                <p>
                  THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, 
                  INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                </p>
              </section>

              <section className="terms-section">
                <h2>Limitation of Liability</h2>
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, TEACHYTECHIE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, 
                  CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, 
                  OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES.
                </p>
              </section>

              <section className="terms-section">
                <h2>Changes to Terms</h2>
                <p>
                  We reserve the right to modify these Terms at any time. We will notify you of any material changes by posting the new Terms 
                  on the Site and updating the "Last Updated" date. Your continued use of the Services after such changes constitutes your 
                  acceptance of the new Terms.
                </p>
              </section>

              <section className="terms-section">
                <h2>Contact Information</h2>
                <p>
                  If you have any questions about these Terms, please contact us at:
                </p>
                <div className="contact-info">
                  <p><strong>Email:</strong> support@teachytechie.com</p>
                  <p><strong>Address:</strong> TeachyTechie, Inc., 123 Learning Street, Education City, EC 12345</p>
                </div>
                <p className="last-updated">
                  <strong>Last Updated:</strong> January 7, 2026
                </p>
              </section>
            </div>

            {/* Sidebar Summary */}
            <aside className="terms-sidebar">
              <div className="sidebar-sticky">
                <h3>Basically,</h3>
                <div className="sidebar-content">
                  <p>
                    We develop a learning community, provide services to create online 
                    courses and learning paths. We will develop more features and services 
                    in the future.
                  </p>
                  <p>
                    You must be 13 or older to use our platform. Users under 18 need 
                    parental supervision.
                  </p>
                  <p>
                    Keep your account secure and information up to date. You're responsible 
                    for all activity under your account.
                  </p>
                  <p>
                    You own your content but give us permission to display and distribute it 
                    through our platform.
                  </p>
                  <p>
                    Premium subscriptions are charged in advance and are non-refundable. 
                    Cancel anytime.
                  </p>
                  <p>
                    All course materials and platform content are protected by intellectual 
                    property laws.
                  </p>
                  <p>
                    We respect your privacy and protect your personal information as described 
                    in our Privacy Policy.
                  </p>
                  <p>
                    We can suspend or terminate accounts that violate our terms of service.
                  </p>
                  <p>
                    Services are provided "as is" without warranties. We're not liable for 
                    indirect damages.
                  </p>
                  <p>
                    We may update these terms occasionally. Continued use means you accept 
                    the changes.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
