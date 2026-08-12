/* ==========================================================================
   Detailed enquiry form — QC-SALES-004B v1.0
   All 10 sections, every question taken verbatim from the Word questionnaire.
   Additions: `email` and `phone` in section 1 (the Word version was emailed
   back, so it never captured contact details).
   ========================================================================== */

window.QC_SCHEMA_DETAILED = {
  id: 'detailed',
  endpoint: '/api/enquiry/detailed',
  storageKey: 'qc-draft-detailed',
  docId: 'QC-SALES-004B',
  title: 'Website Project Enquiry — Detailed',
  estimate: 'About 20–25 minutes',
  intro:
    'This detailed questionnaire helps us understand your business, your customers, and your goals — so the proposal we send you is genuinely tailored, not a template with your name inserted.',

  sections: [
    /* ---- 1 ---------------------------------------------------------- */
    {
      number: 1,
      title: 'Your business',
      subtitle: 'Who you are and how the business works today.',
      questions: [
        {
          id: 'business_name',
          number: '1.1',
          label: 'Business name (legal and trading, if different)',
          type: 'text',
          required: true,
          autocomplete: 'organization'
        },
        {
          id: 'contact_name_role',
          number: '1.2',
          label: 'Your name and role in the business',
          type: 'text',
          required: true,
          autocomplete: 'name'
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
          hint: 'Optional.',
          type: 'tel',
          autocomplete: 'tel'
        },
        {
          id: 'years_operating',
          number: '1.3',
          label: 'How long has the business been operating?',
          type: 'text'
        },
        {
          id: 'revenue_range',
          number: '1.4',
          label: 'Approximate annual revenue range (helps us gauge project scale)',
          hint: 'Not required if you prefer to keep it private — this genuinely helps us right-size the recommendation.',
          type: 'text'
        },
        {
          id: 'staff',
          number: '1.5',
          label: 'How many staff do you have, and what are their key roles?',
          type: 'textarea'
        },
        {
          id: 'what_business_does',
          number: '1.6',
          label: 'In one paragraph, describe what your business does and how you make money',
          hint: 'Written like you would explain it to a stranger at a networking event.',
          type: 'textarea',
          tall: true,
          required: true
        },
        {
          id: 'differentiator',
          number: '1.7',
          label: 'What makes your business genuinely different from your competitors?',
          hint: 'We want the honest answer, not the marketing pitch. Think about what customers tell you when they choose you over someone else.',
          type: 'textarea',
          tall: true
        },
        {
          id: 'customer_sources',
          number: '1.8',
          label: 'Where do most of your current customers come from?',
          hint: 'Word of mouth, Google search, social media, ads, referrals, walk-ins — give us percentages if you can estimate.',
          type: 'textarea'
        }
      ]
    },

    /* ---- 2 ---------------------------------------------------------- */
    {
      number: 2,
      title: 'Your current website',
      subtitle: 'If you have one. Skip anything that does not apply.',
      questions: [
        {
          id: 'current_website_url',
          number: '2.1',
          label: 'Current website URL (if any)',
          type: 'text',
          placeholder: 'https://'
        },
        {
          id: 'current_website_feeling',
          number: '2.2',
          label: 'How do you feel about your current website?',
          type: 'radio',
          options: [
            'It works but looks outdated',
            'It looks fine but does not generate leads or sales',
            'It looks unprofessional and I am embarrassed by it',
            'It is technically broken (slow, mobile issues, forms not working)',
            'We do not have a website at all',
            'It is fine but we have outgrown it'
          ]
        },
        {
          id: 'current_website_likes',
          number: '2.3',
          label: 'What specifically do you like about your current website?',
          hint: 'Anything we should keep.',
          type: 'textarea'
        },
        {
          id: 'current_website_dislikes',
          number: '2.4',
          label: 'What specifically do you dislike or want to fix?',
          type: 'textarea'
        },
        {
          id: 'current_leads_per_month',
          number: '2.5',
          label: 'How many enquiries or leads does your current website generate per month, approximately?',
          hint: 'Even a rough number is fine. If none, just say so.',
          type: 'text'
        }
      ]
    },

    /* ---- 3 ---------------------------------------------------------- */
    {
      number: 3,
      title: 'Goals and success',
      subtitle: 'What this website has to achieve for you.',
      questions: [
        {
          id: 'primary_goal',
          number: '3.1',
          label: 'What is the single most important goal for this new website?',
          hint: 'One goal — the thing you want most.',
          type: 'textarea',
          required: true
        },
        {
          id: 'secondary_goals',
          number: '3.2',
          label: 'What are your secondary goals?',
          hint: 'Two or three additional things that matter but are not the top priority.',
          type: 'textarea'
        },
        {
          id: 'success_measure',
          number: '3.3',
          label: 'How would you measure success 6 months after launch?',
          hint: 'Number of enquiries per month, number of bookings, sales revenue, ranking on Google, customer feedback — how will you know it worked?',
          type: 'textarea'
        },
        {
          id: 'primary_action',
          number: '3.4',
          label: 'What is the primary action you want visitors to take on the site?',
          type: 'radio',
          options: [
            'Book an appointment or consultation',
            'Call or text your business',
            'Fill in a contact or enquiry form',
            'Purchase a product online',
            'Sign up for a newsletter or lead magnet',
            'Download a PDF, guide, or resource',
            'Visit your physical location',
            'Something else (describe below)'
          ]
        },
        {
          id: 'primary_action_other',
          number: '3.5',
          label: "If 'something else' — describe it here",
          type: 'textarea',
          showIf: { field: 'primary_action', equals: 'Something else (describe below)' }
        }
      ]
    },

    /* ---- 4 ---------------------------------------------------------- */
    {
      number: 4,
      title: 'Your customers',
      subtitle: 'The people the site has to convince.',
      questions: [
        {
          id: 'ideal_customer',
          number: '4.1',
          label: 'Describe your ideal customer in as much detail as possible',
          hint: 'Age, location, occupation, income, life situation, what they care about, what they are worried about.',
          type: 'textarea',
          tall: true,
          required: true
        },
        {
          id: 'common_questions',
          number: '4.2',
          label: 'What questions do prospective customers usually ask before choosing you?',
          hint: 'Common questions during the enquiry stage. This helps us design the FAQ and content to address them directly.',
          type: 'textarea',
          tall: true
        },
        {
          id: 'objections',
          number: '4.3',
          label: 'What objections or hesitations do customers have that stop them proceeding?',
          hint: 'Price, trust, uncertainty, timing — anything you find yourself addressing repeatedly.',
          type: 'textarea'
        },
        {
          id: 'testimonials',
          number: '4.4',
          label: 'What do your best customers say about you? (testimonials, reviews, feedback)',
          hint: 'If you have written testimonials or Google reviews we can use, paste 3–5 here or send links.',
          type: 'textarea',
          tall: true
        }
      ]
    },

    /* ---- 5 ---------------------------------------------------------- */
    {
      number: 5,
      title: 'Scope and functionality',
      subtitle: 'What actually needs to be built.',
      questions: [
        {
          id: 'website_type',
          number: '5.1',
          label: 'What type of website are you looking for?',
          type: 'radio',
          required: true,
          options: [
            'Single-page landing page (usually for a specific campaign or offer)',
            'Small business website (5–10 pages)',
            'Larger service website (10–25 pages, multiple services or locations)',
            'E-commerce (Shopify)',
            'E-commerce (WooCommerce)',
            'SaaS or product-focused site',
            'Membership or booking-based site',
            'Redesign or rebuild of existing site',
            'Not sure yet — help us decide'
          ]
        },
        {
          id: 'features',
          number: '5.2',
          label: 'Which of these features do you need?',
          hint: 'Tick all that apply.',
          type: 'checkbox',
          options: [
            'Contact form / enquiry form',
            'Online booking or appointment scheduling',
            'Live chat or WhatsApp integration',
            'Blog or content section',
            'Case studies or portfolio',
            'Testimonials or reviews section',
            'Service area / location pages',
            'Team member profiles',
            'Newsletter signup',
            'Downloadable resources (PDFs, guides)',
            'Google Maps integration',
            'Google reviews widget',
            'Payment processing / online checkout',
            'Customer login area / member portal',
            'Multi-language support',
            'Not sure yet — happy to discuss'
          ]
        },
        {
          id: 'scope_count',
          number: '5.3',
          label: 'How many services, products, or locations should the site cover?',
          hint: 'If it is a service business, list your main services. If e-commerce, roughly how many products. If multi-location, how many.',
          type: 'textarea',
          tall: true
        },
        {
          id: 'copywriting',
          number: '5.4',
          label: 'Do you need copywriting done for the website, or will you provide the content?',
          hint: 'We can write everything, work from your draft content, or a mix. All options are fine — we just need to know which so we can quote accurately.',
          type: 'textarea'
        }
      ]
    },

    /* ---- 6 ---------------------------------------------------------- */
    {
      number: 6,
      title: 'Brand and design',
      subtitle: 'How it should look and feel.',
      questions: [
        {
          id: 'branding_status',
          number: '6.1',
          label: 'Do you have existing branding?',
          type: 'radio',
          options: [
            'Yes — logo, colours, and brand guidelines all locked in',
            'Yes — I have a logo and colours but no formal guidelines',
            'I have a logo but need it refreshed',
            'I need a logo designed from scratch',
            'Not sure — happy to discuss'
          ]
        },
        {
          id: 'liked_websites',
          number: '6.2',
          label: 'Paste 3–5 websites you like the look of — from any industry',
          type: 'url-list',
          count: 5,
          placeholder: 'https://'
        },
        {
          id: 'liked_websites_why',
          number: '6.3',
          label: 'For each one, what specifically do you like about it?',
          hint: 'Colour, typography, layout, tone of voice, imagery, animations — be as specific as you can.',
          type: 'textarea',
          tall: true
        },
        {
          id: 'disliked_websites',
          number: '6.4',
          label: 'Paste 2–3 websites you do NOT like — and why',
          hint: 'Just as important as the previous question. Tells us what to avoid.',
          type: 'textarea',
          tall: true
        },
        {
          id: 'overall_feel',
          number: '6.5',
          label: 'What overall feel should your website have?',
          type: 'radio',
          options: [
            'Modern and minimal',
            'Warm and approachable',
            'Bold and confident',
            'Traditional and trustworthy',
            'Playful and creative',
            'Premium and refined',
            'Technical and precise',
            'Something else (describe below)'
          ]
        },
        {
          id: 'overall_feel_other',
          number: '6.6',
          label: "If 'something else' — describe the feel in your own words",
          type: 'textarea',
          showIf: { field: 'overall_feel', equals: 'Something else (describe below)' }
        }
      ]
    },

    /* ---- 7 ---------------------------------------------------------- */
    {
      number: 7,
      title: 'Competitors',
      subtitle: 'Who you are up against.',
      questions: [
        {
          id: 'competitors',
          number: '7.1',
          label: 'List your top 3 direct competitors (business name and website URL)',
          type: 'textarea',
          tall: true
        },
        {
          id: 'competitors_strengths',
          number: '7.2',
          label: 'What do their websites do well that you should learn from?',
          hint: 'We will audit them anyway, but your view helps.',
          type: 'textarea'
        },
        {
          id: 'competitors_gaps',
          number: '7.3',
          label: 'Where do you think you can win against them?',
          hint: 'What can you offer that they cannot? What gaps do you see in how they present themselves?',
          type: 'textarea',
          tall: true
        }
      ]
    },

    /* ---- 8 ---------------------------------------------------------- */
    {
      number: 8,
      title: 'Budget and timeline',
      subtitle: 'Being upfront about budget speeds everything up.',
      questions: [
        {
          id: 'budget_range',
          number: '8.1',
          label: 'What is your realistic budget range for this project?',
          hint: 'If you tell us A$3,500 and we know the scope needs A$6,000, we can either scale back the scope or explain why the extra investment is worth it.',
          type: 'radio',
          required: true,
          options: [
            'Under A$1,500',
            'A$1,500 – A$3,500',
            'A$3,500 – A$6,000',
            'A$6,000 – A$12,000',
            'A$12,000 – A$25,000',
            'A$25,000+',
            'Not sure — help me understand what is reasonable'
          ]
        },
        {
          id: 'funding',
          number: '8.2',
          label: 'How is this project funded?',
          type: 'radio',
          options: [
            'Existing business cash flow',
            'A specific marketing budget',
            'A one-off investment for growth',
            'Government grant (Victorian or Federal)',
            'External investor or loan',
            'Prefer not to say'
          ]
        },
        {
          id: 'timeline',
          number: '8.3',
          label: 'When would you like the website live?',
          type: 'radio',
          required: true,
          options: [
            'ASAP (rush — additional fee may apply)',
            'Within the next 4–6 weeks',
            'Within the next 2–3 months',
            'Within the next 3–6 months',
            'No firm deadline'
          ]
        },
        {
          id: 'anchor_date',
          number: '8.4',
          label: 'Is there a specific event or date the website needs to be ready for?',
          hint: 'Product launch, opening date, campaign kick-off, conference — anything that anchors the deadline.',
          type: 'textarea'
        }
      ]
    },

    /* ---- 9 ---------------------------------------------------------- */
    {
      number: 9,
      title: 'Logistics and practicalities',
      subtitle: 'The housekeeping that affects the quote.',
      questions: [
        {
          id: 'hosting_domain',
          number: '9.1',
          label: 'Do you already have hosting and a domain name?',
          type: 'radio',
          options: [
            'Yes — I have both and know my login details',
            'Yes — I have both but need to find my login details',
            'I have a domain but no hosting',
            'I have hosting but no domain',
            'I have neither — I need help setting them up'
          ]
        },
        {
          id: 'ongoing_help',
          number: '9.2',
          label: 'After the website is built, do you want ongoing help?',
          type: 'radio',
          options: [
            'Yes — I want a monthly retainer covering hosting, updates, and improvements',
            'Yes — but only occasional updates as needed',
            'No — I want to manage it myself after launch',
            'Not sure yet'
          ]
        },
        {
          id: 'marketing_interest',
          number: '9.3',
          label: 'Are you open to also running Google Ads or SEO to drive traffic to the new site?',
          hint: 'A beautiful website with no visitors does not generate leads. We often package the site build with a marketing plan.',
          type: 'radio',
          options: [
            'Yes — very interested, please include it in the proposal',
            'Maybe — depends on cost, worth discussing',
            'No — website only for now',
            'We already have an agency handling marketing'
          ]
        },
        {
          id: 'decision_maker',
          number: '9.4',
          label: 'Who will be the primary decision-maker on this project?',
          hint: 'And is there anyone else who needs to approve the design or scope?',
          type: 'textarea'
        },
        {
          id: 'anything_else',
          number: '9.5',
          label: 'Anything else we should know?',
          hint: 'This is your chance to tell us the thing that did not fit anywhere else — special requirements, concerns, past experiences with agencies, industry regulations.',
          type: 'textarea',
          tall: true
        }
      ]
    },

    /* ---- 10 --------------------------------------------------------- */
    {
      number: 10,
      title: 'How you found us',
      subtitle: 'Last one — it helps us know what is working.',
      questions: [
        {
          id: 'how_found_us',
          number: '10.1',
          label: 'How did you hear about Quantumclicks?',
          type: 'radio',
          options: [
            'Referral from a friend or business contact',
            'Google search',
            'LinkedIn',
            'Instagram or Facebook',
            'Direct outreach from us',
            'Google Ads',
            'Podcast, article, or event',
            'Other (describe below)'
          ]
        },
        {
          id: 'referrer',
          number: '10.2',
          label: 'If referral — who referred you? (helps us thank them)',
          type: 'text'
        }
      ]
    }
  ]
};
