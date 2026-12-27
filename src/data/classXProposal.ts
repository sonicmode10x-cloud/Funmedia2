export interface ClassXStep {
  number: string;
  title: string;
  description: string;
}

export interface ClassXRateRow {
  tier: string;
  followers: string;
  typicalRange: string;
  note: string;
}

export const CLASS_X_PROPOSAL = {
  referenceId: 'FM-ZUPEE-CLASSX-2026',
  partnerName: 'Class X Presentation',
  partnerType: 'Music Studio & Artist Management',
  campaignBrand: 'Zupee Nepal',
  brandInstagramUrl: 'https://www.instagram.com/zupeenepal/',
  preparedBy: 'Funmedia Nepal',
  agencyRepresentative: 'Samir Gurung, Director',
  agencyAddress: 'Damside, Pokhara, Nepal',
  title: 'Artist Collaboration Proposal',
  headline: 'Simple Paid Video Placements for Class X Presentation Artists',
  summary:
    'We would love to partner with Class X Presentation for the Zupee Nepal influencer campaign. Your artists simply post their normal video in their own style, add the official Zupee Nepal lower-third we provide, include #zupeenepal in the caption, and collaborate with @zupeenepal on the Instagram post.',
  keyHighlights: [
    { label: 'Video Type', value: 'Regular Artist Video' },
    { label: 'Instagram Post', value: 'Collab w/ @zupeenepal' },
    { label: 'Branding Required', value: 'Lower-Third + #zupeenepal' },
    { label: 'Payment Terms', value: '100% After Completion' },
  ],
  howItWorks: [
    {
      number: '01',
      title: 'Share Your Artist List',
      description:
        'Send us the list of interested artists from Class X Presentation with their social handles, follower counts, and expected rates.',
    },
    {
      number: '02',
      title: 'Confirm Artists & Price',
      description:
        'We agree together on the selected artists, final rate per artist, posting platforms, and upload schedule.',
    },
    {
      number: '03',
      title: 'Post Regular Video + IG Collab',
      description:
        'Each artist uploads their own video (any length, usual style), inserts the official Zupee Nepal lower-third (no changes), adds #zupeenepal in the caption, and sends an Instagram collaboration invite to @zupeenepal.',
    },
    {
      number: '04',
      title: 'Verify & Get Paid 100%',
      description:
        'Once the post is live and the link is shared with us, we release 100% of the agreed payment after completion.',
    },
  ] as ClassXStep[],
  artistChecklist: [
    {
      title: 'Instagram Post Collaboration Required',
      detail:
        'Send/invite @zupeenepal as a collaborator when posting the video on Instagram.',
    },
    {
      title: 'Content Style',
      detail:
        'You can create the video in your own style and content category, keeping it natural and engaging for your audience.',
    },
    {
      title: 'Any Video Length',
      detail: 'Short reels or longer music/performance clips—any video length is welcome.',
    },
    {
      title: 'Official Lower-Third Only',
      detail:
        'An official Zupee Nepal lower-third will be provided and must be inserted into the video without modifications.',
    },
    {
      title: 'Required Caption Hashtag',
      detail: 'Add #zupeenepal to the post caption.',
    },
    {
      title: 'Platforms',
      detail:
        'Instagram Reels, Facebook Reels, and/or TikTok (we confirm the exact platforms per artist before posting).',
    },
  ],
  classXProvides: [
    'List of available artists with Instagram, Facebook, and TikTok links.',
    'Standard rate and best studio/group rate (NPR) for each artist.',
    'Smooth coordination with artists so videos go live on time.',
    'Sharing the live post links after upload for quick verification.',
    'One point of contact for booking, updates, and payment.',
  ],
  weProvide: [
    'Official Zupee Nepal lower-third file ready to place on the video.',
    'Simple posting guide, @zupeenepal collab handle, and required hashtag (#zupeenepal).',
    'Quick review before upload so there are no surprises.',
    '100% payment after completion based on the agreed rates.',
    'Clear tracking of every confirmed artist and payout.',
  ],
  rateGuide: [
    {
      tier: 'Nano',
      followers: '10K – 25K',
      typicalRange: 'NPR 5,000 – 7,500',
      note: 'Good for emerging studio artists & dancers',
    },
    {
      tier: 'Micro',
      followers: '25K – 75K',
      typicalRange: 'NPR 7,500 – 12,000',
      note: 'Strong engagement & local music fans',
    },
    {
      tier: 'Upper Micro',
      followers: '75K – 150K',
      typicalRange: 'NPR 12,000 – 20,000',
      note: 'Wide youth & entertainment reach',
    },
    {
      tier: 'Mid-Tier',
      followers: '150K+',
      typicalRange: 'Custom Quote',
      note: 'Let us know your best artist package rate',
    },
  ] as ClassXRateRow[],
  simpleTerms: [
    'One-time campaign with no long-term lock-in. Future waves can be agreed separately.',
    '100% payment is released after the agreed post is live and verified.',
    'The official Zupee Nepal lower-third must be used as provided (no cropping, recoloring, or edits).',
    'The caption must include #zupeenepal and the Instagram post must be shared as a collaboration with @zupeenepal.',
    'Content should stay clean, original, and safe for the brand and platform rules.',
  ],
  benefits: [
    'Zero extra shoot cost or script work for the studio.',
    'Artists keep full creative freedom with their music and style.',
    'Fast, clear revenue opportunity for multiple artists at once.',
    'Easy to repeat in future campaign rounds if both sides are happy.',
  ],
  shareSummaryText: `Hi Class X Presentation team!

Here is our simple proposal for the Zupee Nepal influencer campaign (https://www.instagram.com/zupeenepal/):

How it works:
• Artists post their normal video (any length, their own style).
• Insert the official Zupee Nepal lower-third we provide (no changes).
• Add #zupeenepal in the post caption.
• Collaboration is required for the Instagram post (invite @zupeenepal as a collaborator).

Payment:
• 100% payment after completion once the agreed post is live.

Next step:
Please share the list of available artists, their IG/FB/TT links, follower counts, and your best rate per artist (or studio package rate).

Thank you!
Samir Gurung — Funmedia Nepal`,
};
