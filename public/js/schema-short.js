/* ==========================================================================
   Short enquiry form — QC-SALES-004A v1.0
   Every question below is taken verbatim from the Word questionnaire.
   The only additions are `email` and `phone` in section 1: the Word version
   was emailed back, so it never needed contact details. A web form does.
   ========================================================================== */

window.QC_SCHEMA_SHORT = {
  id: 'short',
  endpoint: '/api/enquiry/short',
  storageKey: 'qc-draft-short',
  docId: 'QC-SALES-004A',
  title: 'Website Project Enquiry',
  estimate: 'About 10 minutes',
  intro:
    'This short questionnaire helps us understand what you are looking for so we can prepare a proposal that fits your business — not a generic template.',

  sections: [
    {
      number: 1,
      title: 'About you and your business',
      subtitle: 'A few basics so we know who we are talking to.',
      questions: [
        {
          id: 'contact_name',
          number: '1.1',
          label: 'Your name',
          type: 'text',
          required: true,
          autocomplete: 'name'
        },
        {
          id: 'business_name',
          number: '1.1',
          label: 'Business name',
          type: 'text',
          required: true,
          autocomplete: 'organization'
        },
        {
          id: 'email',
          label: 'Email address',
          hint: 'This is where we will send your proposal.',
          type: 'email',
          required: true,
          autocomplete: 'email'
        },
        {
          id: 'phone',
          label: 'Phone number',
          hint: 'Optional — useful if we need a quick clarification.',
          type: 'tel',
          autocomplete: 'tel'
        },
        {
          id: 'current_website',
          number: '1.2',
          label: 'Website of your current business, if any',
          hint: 'Even a Facebook page or Instagram link is fine if you do not have a website yet.',
          type: 'text'
        },
        {
          id: 'what_business_does',
          number: '1.3',
          label: 'What does your business do, in one or two sentences?',
          hint: 'Written like you would explain it to a friend at a barbecue — not a formal description.',
          type: 'textarea',
          required: true
        },
        {
          id: 'locations',
          number: '1.4',
          label: 'Where are you based, and where are your customers based?',
          hint: 'City and state is enough. If you serve national or international customers, mention that.',
          type: 'textarea'
        }
      ]
    },

    {
      number: 2,
      title: 'The project',
      subtitle: 'What you want built, and what it needs to achieve.',
      questions: [
        {
          id: 'website_type',
          number: '2.1',
          label: 'What kind of website are you looking for?',
          type: 'radio',
          required: true,
          options: [
            'A simple one-page landing page (usually to support Google or Facebook ads)',
            'A small business website (5–10 pages: home, services, about, contact, etc.)',
            'A larger service website (10+ pages, multiple service areas or locations)',
            'An online store (Shopify or WooCommerce e-commerce)',
            'A rebuild or redesign of an existing website',
            'Not sure yet — happy to discuss on the call'
          ]
        },
        {
          id: 'main_goal',
          number: '2.2',
          label: 'What is the main goal of the website?',
          hint: 'For example: get more phone calls, book more appointments, sell products online, look professional, appear higher on Google. Just tell us what success would look like.',
          type: 'textarea',
          required: true
        },
        {
          id: 'ideal_customers',
          number: '2.3',
          label: 'Who are your ideal customers?',
          hint: 'Age, location, what they do — as much detail as you have. If you already have a clear picture of your typical customer, that helps us design for them specifically.',
          type: 'textarea'
        }
      ]
    },

    {
      number: 3,
      title: 'Budget and timeline',
      subtitle: 'Helps us propose the right level of solution.',
      questions: [
        {
          id: 'budget_range',
          number: '3.1',
          label: 'What is your rough budget range for this project?',
          hint: 'We know this feels like a sensitive question — but it helps us propose the right level of solution. We would rather propose something that fits than send you a quote that misses the mark.',
          type: 'radio',
          required: true,
          options: [
            'Under A$1,500 (usually a landing page or simple project)',
            'A$1,500 – A$3,500 (small business website)',
            'A$3,500 – A$6,000 (mid-sized service website)',
            'A$6,000 – A$12,000 (larger or more complex site)',
            'A$12,000+ (e-commerce, custom development)',
            'Not sure — happy to discuss'
          ]
        },
        {
          id: 'timeline',
          number: '3.2',
          label: 'When would you like the website live?',
          type: 'radio',
          required: true,
          options: [
            'As soon as possible (rush)',
            'Within the next 4–6 weeks',
            'Within the next 2–3 months',
            'No specific deadline'
          ]
        }
      ]
    },

    {
      number: 4,
      title: 'Look and feel',
      subtitle: 'Helps us match your taste and brand.',
      questions: [
        {
          id: 'liked_websites',
          number: '4.1',
          label: 'Do you have three websites you like the look of? (from any industry)',
          hint: 'Just paste the URLs. We will look at what you responded to about them.',
          type: 'url-list',
          count: 3,
          placeholder: 'https://'
        },
        {
          id: 'existing_branding',
          number: '4.2',
          label: 'Do you have existing branding? (logo, colours, brand guidelines)',
          type: 'textarea'
        }
      ]
    },

    {
      number: 5,
      title: 'Anything else',
      subtitle: 'The last box, for anything we did not ask.',
      questions: [
        {
          id: 'anything_else',
          number: '5.1',
          label: 'Anything else we should know before we prepare a proposal?',
          hint: 'This is where you tell us the thing you did not know how to answer above — special requirements, past experiences with agencies, particular concerns.',
          type: 'textarea',
          tall: true
        }
      ]
    }
  ]
};
