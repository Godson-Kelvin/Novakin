import { motion } from 'framer-motion';
import { Printer, Download } from 'lucide-react';

/* ============================================================
   1. AGREEMENT BETWEEN INTENDED PARENT(S) AND SURROGATE
   (public — shown on landing page)
   ============================================================ */
export function IntendedParentSurrogateAgreement() {
  const download = () => {
    const blob = new Blob([intendedParentSurrogateText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surrogacy-agreement-intended-parent-surrogate.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 print:hidden">
        <button onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold text-xs transition">
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
        <button onClick={download}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold text-xs transition">
          <Download className="w-3.5 h-3.5" /> Download
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="bg-white border border-pink-200 rounded-2xl p-6 sm:p-8 text-[13px] leading-relaxed text-gray-800 shadow-sm"
      >
        <div className="text-center border-b-2 border-pink-300 pb-4 mb-6">
          <div className="text-xs uppercase tracking-widest text-pink-600 font-bold">NovaKin</div>
          <h2 className="text-2xl sm:text-3xl font-black text-maroon mt-1">SURROGACY AGREEMENT</h2>
        </div>

        <p className="mb-6">
          This Agreement is entered into this <Blank width="60px" /> day of <Blank width="100px" /> 26, between (<U>Intended Parent Name(s)</U>), hereinafter referred to as the <strong>"Intended Parent (s)"</strong> and (<U>Surrogate Name</U>), hereinafter referred to as the <strong>"Surrogate"</strong>.
        </p>

        <Section n="1" title="INTENTIONS AND UNDERSTANDINGS:">
          <Clause id="1.1">The parties mutually desires for the Surrogate to carry and give birth to a child or children for the Intended Parents(s).</Clause>
          <Clause id="1.2">It is understood by all parties that the Surrogate does not intend to parent, claim, or seek custody of any child(ren) born from this agreement.</Clause>
        </Section>

        <Section n="2" title="MEDICAL PROCEDURES:">
          <Clause id="2.1">The Surrogate agrees to undergo all medical procedures required for the conception of the child, including but not limited to, embryo transfer.</Clause>
          <Clause id="2.2">The Intended Parent(s) shall be financially responsible for all medical expenses associated with the surrogacy.</Clause>
          <Clause id="2.3">The Surrogate agrees to undergo all necessary medical treatments and procedures at <strong>Roma Fertility Hospital, Kumasi Asuoyeboah</strong> only.</Clause>
        </Section>

        <Section n="3" title="COMPENSATION">
          <Clause id="3.1">In consideration of the services and risks understand by the Surrogate the Intended Parents agree to pay the Surrogate a fee of <strong>GH¢----</strong> after the delivery of the child(ren).</Clause>
          <Clause id="3.2">The Intended parents agree to accommodate and provide a monthly stipend of <strong>GH¢----</strong> to the surrogate and 3 extra months after delivery.</Clause>
          <Clause id="3.3">The surrogate will be paid <strong>GH¢----</strong> if the child(ren) is delivered through the cesarian session by the intended parents.</Clause>
          <Clause id="3.4">In the event where the surrogate delivers more than one baby the Intended Parents shall pay an additional <strong>GH¢----</strong> to the surrogate.</Clause>
        </Section>

        <Section n="4" title="PAYMENT PLAN">
          <Clause id="4.1">All payment must be done through the agency to the surrogate.</Clause>
        </Section>

        <Section n="5" title="PARENTAL RIGHTS:">
          <Clause id="5.1">The Surrogate agrees to relinquish all parental rights to the child immediately upon birth.</Clause>
          <Clause id="5.2">The Intended Parent(s) shall be recognized as the legal parents (5) of the child(ren).</Clause>
        </Section>

        <Section n="6" title="LIFESTYLE AND CONDUCT:">
          <Clause id="6.1">The Surrogate agrees to maintain a health lifestyle, refrain from activities such as smoking, consuming alcohol, or using recreational drugs, and follow medical advice regarding her health and the health of the unborn child.</Clause>
          <Clause id="6.2">The Surrogate agree to obtain from sex or any sexual activity during the pregnancy period.</Clause>
        </Section>

        <Section n="7" title="TERMINATION OF PREGNANCY:">
          <Clause id="7.1">In the event of medical necessity, as determined by the Medical PR actioner at Ruma Medical Center, decisions regarding the termination of the pregnancy will be made by "Intended Parent(s) or "Surrogate" or "Jointly"</Clause>
        </Section>

        <Section n="8" title="CONFIDENTIALITY:">
          <Clause id="8.1">All parties agree to maintain the confidentiality of all personal and medical information obtained during this agreement.</Clause>
        </Section>

        <Section title="TERM AND TERMINATION">
          <p>This Agreement shall begin on the Effective Date and shall continue until the Surrogate has delivered the child(ren) and all obligations herein have been fulfilled.</p>
        </Section>

        <Section title="GOVERNING LAW:">
          <p>This Agreement shall be governed by the laws of Ghana.</p>
        </Section>

        <Section title="AMENDMENTS:">
          <p>Any amendments to this Agreement must be in writing and signed by all parties.</p>
        </Section>

        <Section title="ENTIRE AGREEMENT:">
          <p>This Agreement contains the entire agreement between the parties and supersedes all prior negotiations, understanding and agreements between the parties.</p>
        </Section>

        {/* Signatures */}
        <div className="mt-8 space-y-6 border-t-2 border-pink-300 pt-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
               <SigLabel label="Intended Parent(s) Name" />
               <SigLabel label="Signature of Intended Parent(s)" />
               <SigLabel label="Date" />
               <div className="pt-2">
                 <SigLabel label="Name of Witness" />
                 <SigLabel label="Signature of Witness" />
                 <SigLabel label="Date" />
               </div>
            </div>
            <div className="space-y-4">
               <SigLabel label="Name of Surrogate Gestational Carrier" />
               <SigLabel label="Signature of Surrogate Gestational Carrier" />
               <SigLabel label="Date" />
               <div className="pt-2">
                 <SigLabel label="Name of Witness" />
                 <SigLabel label="Signature of Witness" />
                 <SigLabel label="Date" />
               </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ============================================================
   2. AGREEMENT BETWEEN SURROGATES AND AGENCY
   (private — shown only to logged-in surrogate-user)
   ============================================================ */
export function SurrogateAgencyAgreement() {
  const download = () => {
    const blob = new Blob([surrogateAgencyText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surrogate-agency-agreement.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 print:hidden">
        <button onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition">
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
        <button onClick={download}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition">
          <Download className="w-3.5 h-3.5" /> Download
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 text-[13px] leading-relaxed text-gray-800 shadow-sm"
      >
        <div className="text-center border-b-2 border-emerald-300 pb-4 mb-6">
          <div className="text-xs uppercase tracking-widest text-emerald-600 font-bold">NovaKin Agency Limited</div>
          <h2 className="text-2xl sm:text-3xl font-black text-maroon mt-1">AGREEMENT BETWEEN SURROGATES AND AGENCY</h2>
        </div>

        <p className="mb-6">
          This agreement is made between <Blank width="220px" />, residing at <Blank width="220px" />{' '}
          (hereinafter referred to as <strong>"Surrogate"</strong>), 
          <strong> NOVAKIN AGENCY LIMITED</strong>, located at <strong>ASUOYEBOAH - KUMASI</strong>{' '}
          (hereinafter referred to as <strong>"Agency"</strong>).
        </p>

        <Section n="1" title="Purpose">
          <p>
            The purpose of this agreement is to establish the terms and conditions for the Surrogate to carry a child for the Hospital through the process of surrogacy, facilitated by the Agency.
          </p>
        </Section>

        <Section n="2" title="Responsibilities of the Surrogate">
          <ul className="space-y-2">
            <Bullet>The Surrogate agrees to undergo all necessary medical and psychological evaluations as required by the Agency and medical professionals.</Bullet>
            <Bullet>The Surrogate agrees to adhere to the medical protocols and recommendations provided by the medical team.</Bullet>
            <Bullet>The Surrogate agrees to abstain from alcohol, smoking, and illicit drugs during the surrogacy process and pregnancy.</Bullet>
            <Bullet>The Surrogate agrees to attend all scheduled appointments and communicate regularly with the Agency and medical professionals.</Bullet>
            <Bullet>The Surrogate agrees to cooperate with the Hospital and the Agency in all aspects of the surrogacy process.</Bullet>
          </ul>
        </Section>

        <Section n="3" title="Responsibilities of the Agency">
          <ul className="space-y-2">
            <Bullet>The Agency will provide comprehensive support and guidance to the Surrogate and Management of the Hospital throughout the surrogacy process.</Bullet>
            <Bullet>The Agency will facilitate communication and coordination between the Surrogate, Management of the Hospital, and the medical professionals.</Bullet>
            <Bullet>The Agency will ensure that all legal aspects of the surrogacy process are handled in compliance with applicable laws.</Bullet>
            <Bullet>The Agency will provide counseling and support services to the Surrogate and the Management of the Hospital.</Bullet>
          </ul>
        </Section>

        <Section n="4" title="Financial Compensation">
          <ul className="space-y-2">
            <Bullet>The Agency will receive a fee equal to 15% of the total compensation paid to the Surrogate. This fee will be deducted from the payments made by the Intended Parents.</Bullet>
            <Bullet>The Surrogate will receive full payments after delivery from the hospital management.</Bullet>
          </ul>
        </Section>

        <Section n="5" title="Legal and Ethical Considerations">
          <ul className="space-y-2">
            <Bullet>This agreement is subject to all applicable laws and regulations.</Bullet>
            <Bullet>All parties agree to act in good faith and with the best interests of the child in mind.</Bullet>
            <Bullet>The legal parentage of the child will be established through a court order, as determined by the laws of [State/Jurisdiction].</Bullet>
          </ul>
        </Section>

        <Section n="6" title="Termination">
          <ul className="space-y-2">
            <Bullet>This agreement may be terminated by mutual written consent of all parties.</Bullet>
            <Bullet>This agreement may be terminated by any party if the other party breaches the terms of the agreement.</Bullet>
            <Bullet>In the event of termination, the parties will negotiate the terms of the termination, including compensation and responsibilities.</Bullet>
          </ul>
        </Section>

        <Section n="7" title="Confidentiality">
          <p>All parties agree to maintain the confidentiality of all information related to the surrogacy process.</p>
        </Section>

        <Section n="8" title="Governing Law">
          <p>This agreement shall be governed by and construed in accordance with the laws of [State/Jurisdiction].</p>
        </Section>

        <Section n="9" title="Signatures">
          <p className="mb-4">By signing below, all parties acknowledge that they have read and understood this agreement and agree to be bound by its terms and conditions.</p>
          
          <div className="space-y-6">
            <div className="border-l-2 border-emerald-100 pl-4 py-2">
              <SigLabelAgency role="Surrogate" placeholder="[Surrogate's Full Name]" />
              <SigLabelAgency role="Signature" />
              <SigLabelAgency role="Date" />
            </div>
            
            <div className="border-l-2 border-emerald-100 pl-4 py-2">
              <SigLabelAgency role="Surrogate’s Witness" placeholder="(Full Name)" />
              <SigLabelAgency role="Signature" />
              <SigLabelAgency role="Date" />
            </div>

            <div className="border-l-2 border-emerald-100 pl-4 py-2">
              <SigLabelAgency role="Agency" placeholder="[Agency's Full Name]" />
              <SigLabelAgency role="Signature" />
              <SigLabelAgency role="Date" />
            </div>
          </div>
        </Section>

        <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl text-[11px] text-gray-500 italic">
          <strong>Disclaimer:</strong> This is a sample agreement and should not be considered legal advice. It is recommended to consult with legal professionals specializing in surrogacy to create a legally binding agreement tailored to your specific circumstances and jurisdiction.
        </div>
      </motion.div>
    </div>
  );
}

  /* ============================================================
     3. AGREEMENT BETWEEN PARENT AND AGENCY
     (private — shown only to logged-in visitor / parent)
     ============================================================ */
  export function ParentAgencyAgreement() {
    const download = () => {
      const blob = new Blob([parentAgencyText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'surrogacy-agreement-parent-agency.txt';
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 print:hidden">
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold text-xs transition">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button onClick={download}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold text-xs transition">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-white border border-pink-200 rounded-2xl p-6 sm:p-8 text-[13px] leading-relaxed text-gray-800 shadow-sm"
        >
          <div className="text-center border-b-2 border-pink-300 pb-4 mb-6">
            <div className="text-xs uppercase tracking-widest text-pink-600 font-bold">NovaKin Agency Limited</div>
            <h2 className="text-2xl sm:text-3xl font-black text-maroon mt-1">SURROGACY AGREEMENT</h2>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-[13px]">{parentAgencyText}</pre>
        </motion.div>
      </div>
    );
  }

/* ==================== Helpers ==================== */

function Section({ n, title, children }: { n?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="font-black text-maroon mb-2 mt-4">{n && `${n}. `}{title}</h3>
      <div className="space-y-1.5 pl-2">{children}</div>
    </div>
  );
}

function Clause({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="font-bold text-pink-600 shrink-0">{id}</span>
      <span>{children}</span>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-emerald-500 shrink-0 mt-0.5">•</span>
      <span>{children}</span>
    </li>
  );
}

function Blank({ width = '150px' }: { width?: string }) {
  return (
    <span className="inline-block border-b border-gray-400 align-baseline mx-1" style={{ minWidth: width, height: '1em' }} />
  );
}

function SigLabel({ label }: { label: string }) {
  return (
    <div className="mb-2">
      <div className="text-[10px] text-gray-500 uppercase font-bold">{label}</div>
      <div className="border-b border-gray-300 h-6"></div>
    </div>
  );
}

function SigLabelAgency({ role, placeholder }: { role: string; placeholder?: string }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="text-[11px] text-gray-400 w-32 shrink-0 font-bold uppercase tracking-wide">{role}:</span>
      <div className="flex-1 border-b border-gray-300 h-6 text-gray-400 text-[11px] italic">
        {placeholder || ''}
      </div>
    </div>
  );
}

function U({ children }: { children: React.ReactNode }) {
  return <span className="underline decoration-pink-300 underline-offset-2 mx-0.5">{children}</span>;
}

/* ==================== Plain-text versions for download ==================== */

const intendedParentSurrogateText = `SURROGACY AGREEMENT

This Agreement is entered into this ___ day of ___________ 26, between 
(Intended Parent Name(s)), hereinafter referred to as the "Intended Parent (s)" 
and (Surrogate Name), hereinafter referred to as the "Surrogate".

1. INTENTIONS AND UNDERSTANDINGS:
1.1 The parties mutually desires for the Surrogate to carry and give birth to a 
    child or children for the Intended Parents(s).
1.2 It is understood by all parties that the Surrogate does not intend to parent, 
    claim, or seek custody of any child(ren) born from this agreement.

2. MEDICAL PROCEDURES:
2.1 The Surrogate agrees to undergo all medical procedures required for the 
    conception of the child, including but not limited to, embryo transfer.
2.2 The Intended Parent(s) shall be financially responsible for all medical 
    expenses associated with the surrogacy.
2.3 The Surrogate agrees to undergo all necessary medical treatments and 
    procedures at the Hospital, Kumasi Asuoyeboah only.

3. COMPENSATION
3.1 In consideration of the services and risks understand by the Surrogate the 
    Intended Parents agree to pay the Surrogate a fee of GH¢---- after the 
    delivery of the child(ren).
3.2 The Intended parents agree to accommodate and provide a monthly stipend of 
    GH¢---- to the surrogate and 3 extra months after delivery.
3.3 The surrogate will be paid GH¢---- if the child(ren) is delivered through 
    the cesarian session by the intended parents.
3.4 In the event where the surrogate delivers more than one baby the Intended 
    Parents shall pay an additional GH¢---- to the surrogate.

4. PAYMENT PLAN
4.1 All payment must be done through the agency to the surrogate.

5. PARENTAL RIGHTS:
5.1 The Surrogate agrees to relinquish all parental rights to the child 
    immediately upon birth.
5.2 The Intended Parent(s) shall be recognized as the legal parents (5) of the 
    child(ren).

6. LIFESTYLE AND CONDUCT:
6.1 The Surrogate agrees to maintain a health lifestyle and follow medical advice.
6.2 The Surrogate agree to obtain from sex or any sexual activity during the 
    pregnancy period.

7. TERMINATION OF PREGNANCY:
7.1 Decisions regarding the termination of the pregnancy will be made by 
    "Intended Parent(s)" or "Surrogate" or "Jointly".

8. CONFIDENTIALITY:
8.1 All parties agree to maintain the confidentiality of all information.

SIGNATURES
Intended Parent(s) Name ________________ Signature ______________ Date _______
Surrogate Name         ________________ Signature ______________ Date _______
Witness Name           ________________ Signature ______________ Date _______
Witness Name           ________________ Signature ______________ Date _______
`;

const surrogateAgencyText = `AGREEMENT BETWEEN SURROGATES AND AGENCY

This agreement is made between _________________________, residing at 
_________________________ (hereinafter referred to as "Surrogate"), 
NOVAKIN AGENCY LIMITED, located at ASUOYEBOAH - KUMASI (hereinafter referred to as "Agency").

1. Purpose
The purpose of this agreement is to establish the terms and conditions for the Surrogate to carry a child for the Hospital (Ruma Fertility Limited) through the process of surrogacy, facilitated by the Agency.

2. Responsibilities of the Surrogate
• The Surrogate agrees to undergo all necessary medical and psychological evaluations.
• The Surrogate agrees to adhere to the medical protocols and recommendations.
• The Surrogate agrees to abstain from alcohol, smoking, and illicit drugs.
• The Surrogate agrees to attend all scheduled appointments.
• The Surrogate agrees to cooperate with the Hospital and the Agency.

3. Responsibilities of the Agency
• The Agency will provide comprehensive support and guidance.
• The Agency will facilitate communication and coordination.
• The Agency will ensure all legal aspects are handled in compliance with laws.
• The Agency will provide counseling and support services to the Surrogate and the Management of the Hospital.

4. Financial Compensation
• The Agency will receive a fee equal to 15% of the total compensation paid to the Surrogate. 
  This fee will be deducted from the payments made by the Intended Parents.
• The Surrogate will receive full payments after delivery from the hospital management.

5. Legal and Ethical Considerations
• This agreement is subject to all applicable laws and regulations.
• All parties agree to act in good faith.
• Legal parentage will be established through a court order.

6. Termination
• This agreement may be terminated by mutual written consent.
• Breaches of terms may result in termination.
• Termination terms will be negotiated.

7. Confidentiality
All parties agree to maintain confidentiality.

8. Governing Law
Laws of the applicable jurisdiction.

9. Signatures
By signing below, all parties acknowledge that they have read and understood this agreement and agree to be bound by its terms and conditions.

Surrogate Printed Name: _________________ Signature: ____________ Date: _________
Witness Printed Name:   _________________ Signature: ____________ Date: _________
Agency Representative:  _________________ Signature: ____________ Date: _________
`;

const parentAgencyText = `SURROGACY AGREEMENT
This Surrogacy Agreement (the "Agreement") is made and entered into on this [Date] by and 
between: 
1. The Agency: 
[Agency Name] 
[Agency Address] 

2. The Intended Parents: 
[Intended Parent 1 Name] and [Intended Parent 2 Name] 
[Intended Parents' Address] 
WHEREAS, the Intended Parents desire to have a child through gestational surrogacy; 
WHEREAS, the Agency facilitates surrogacy arrangements and has identified a potential 
Surrogate; 
WHEREAS, the Intended Parents wish to engage the Agency's services for this purpose; 
NOW, THEREFORE, in consideration of the mutual covenants and promises contained 
herein, the parties agree as follows: 
1. Services Provided by Agency: 
The Agency agrees to provide comprehensive services to the Intended Parents, including 
but not limited to: 
a. Surrogate screening and matching. 
b. Coordination of medical appointments and procedures. 
c. Facilitation of legal consultations. 
d. Ongoing support and counselling for all parties. 
e. Management of financial disbursements. 

2. Responsibilities of Intended Parents: 
The Intended Parents agree to: 
a. Pay all agreed-upon fees to the Agency and Surrogate as outlined in the financial 
addendum. 
b. Cooperate fully with the Agency and the medical team. 
c. Abide by the terms of the Gestational Carrier Agreement with the Surrogate. 
d. Provide necessary documentation as requested by the Agency. 

3. Surrogate Identification and Gestational Carrier Agreement: 
The Agency will present potential Surrogate candidates to the Intended Parents for review. 
Upon selection of a Surrogate, a separate Gestational Carrier Agreement will be executed 
between the Intended Parents and the Surrogate, which will detail the Surrogate's rights, 
responsibilities, medical care, compensation, and relinquishment of parental rights. This 
Agreement is contingent upon the execution of such Gestational Carrier Agreement. 

4. Fees and Payments: 
The Intended Parents agree to pay the Agency a total fee of 15% of the Amount been paid to 
the Surrogate for services rendered. This fee will be paid according to the payment 
schedule outlined in a separate Financial Addendum, which is incorporated herein by 
reference. All payments will be managed by the Agency through an escrow account. 

5. Confidentiality: 
All parties agree to maintain the confidentiality of the surrogacy arrangement, including the 
identities of the parties, medical information, and personal details, except as required by 
law or for necessary medical and legal consultations. 

6. Term and Termination: 
This Agreement shall commence on the Effective Date and shall continue until the 
completion of the surrogacy process, including the birth of the child and post-natal 
arrangements as agreed upon. Termination clauses will be detailed in the Gestational 
Carrier Agreement. 

7. Governing Law: 
This Agreement shall be governed by and construed in accordance with the laws of 
[State/Country where the surrogacy will take place]. 
IN WITNESS WHEREOF, the parties have executed this Agreement as of the date first 
written above. 
AGENCY: 
_________________________ 
[Authorized Representative Name] 
[Title] 
INTENDED PARENTS: 
_________________________ 
[Intended Parent 1 Name] 
_________________________ 
[Intended Parent 2 Name]  
`;
