// All page text lives here.
export const site = {
  url: 'https://haswinpratama.github.io',
  name: 'M. Haswin Anugrah Pratama',
  shortName: 'Haswin Pratama', // used in page titles, as people search for it
  role: 'AI Engineer at Bank Rakyat Indonesia and PhD candidate at Telkom University',
  intro: 'I build computer vision and language model systems for banking. My doctoral research is on face anti-spoofing: telling a live person from a photo, a replayed video or a deepfake, so that paying with your face can be trusted.',
  email: 'haswinpratama21@gmail.com',
  cvFile: '/Haswin-Pratama-CV.pdf', // made by make-cv.mjs from the data below
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/haswinpratama'],
    ['Google Scholar', 'https://scholar.google.com/citations?user=wa0BEJcAAAAJ&hl=en'],
    ['ORCID', 'https://orcid.org/0009-0009-5900-7040'],
    ['GitHub', 'https://github.com/HaswinPratama'],
  ],
};

// Each topic is a card on /research/ and a page of its own.
// A figure is a row of cells: [drawing from diagrams.mjs, title, caption, optional tag]. flow: true draws it as ordered steps.
export const topics = [
  { slug: 'face-anti-spoofing', title: 'Face anti-spoofing',
    summary: 'Is there a real, live person in front of the camera, or only a photo, a screen or a mask?',
    lead: 'A face recognition system can tell you whose face it sees. On its own, it cannot tell you whether that face is really there.',
    sections: [
      { heading: 'What the camera might be looking at',
        text: 'Someone who wants to pass as you does not need your face. A picture of it may be enough. Showing a camera a fake face like this is called a presentation attack.',
        figure: { cells: [
          ['live', 'A live person', 'The only case that should be accepted.', 'Accept'],
          ['photo', 'A printed photo', 'A picture on paper, held up to the camera.', 'Reject'],
          ['replay', 'A replayed video', 'A recording played on a phone or tablet.', 'Reject'],
          ['mask', 'A mask', 'A copy of the face that someone can wear.', 'Reject'],
        ] } },
      { heading: 'Two places to look for clues',
        text: 'A fake can be convincing at a glance and still give itself away, either in the fine detail of one picture or in how the picture changes from moment to moment.',
        figure: { cells: [
          ['detail', 'In space: one frame, up close', 'Paper, ink and screens leave patterns that skin does not have.'],
          ['motion', 'In time: many frames, in order', 'A live face moves and shifts naturally. A flat copy moves as one piece.'],
        ] } },
      { heading: 'Where my research fits', text: 'Many methods rely mostly on one kind of clue. My dissertation works towards a single model that uses both, which is what “spatio-temporal analysis” in its title means.' },
    ] },
  { slug: 'deepfake-detection', title: 'Deepfake detection',
    summary: 'Has the face in this video been swapped or altered by software?',
    lead: 'A deepfake is a video in which software has replaced or changed a face. The person you see may never have done what the video shows.',
    sections: [
      { heading: 'A different attack, in a different place',
        text: 'A printed photo or a mask fools the camera. A deepfake changes the video itself. A system that guards only one of these points leaves the other open.',
        figure: { flow: true, cells: [
          ['spoofed', 'In front of the camera', 'A photo, screen or mask is held up.', 'Spoofing happens here'],
          ['camera', 'The camera', 'It records whatever is in front of it.'],
          ['video', 'The video', 'Software changes the face in the images.', 'Deepfakes happen here'],
          ['verdict', 'The check', 'Is this a real, unaltered face?'],
        ] } },
      { heading: 'What gives a deepfake away',
        text: 'The best deepfakes are hard to spot by eye, so a detector is trained to notice small faults that people miss.',
        figure: { cells: [
          ['blend', 'Within one frame', 'The new face has to be blended into the old one. The join can leave traces in colour, light or sharpness.'],
          ['jitter', 'Across frames', 'Small features may shift or flicker from one frame to the next in ways a real face would not.'],
        ] } },
      { heading: 'Where my research fits', text: 'Spoofing and deepfakes are often studied separately. For someone relying on the system, they raise the same question: is this really the person, here and now? I am interested in answering it for both.' },
    ] },
  { slug: 'secure-face-payment', title: 'Secure face payment',
    summary: 'How can someone pay with their face, without anyone else being able to?',
    lead: 'Paying with your face means no card, phone or PIN. It also means the system must be sure that it is really you.',
    sections: [
      { heading: 'What happens when you pay with your face',
        text: 'Two separate questions have to be answered before any money moves. My research is about the first one.',
        figure: { flow: true, cells: [
          ['verdict', 'Look at the camera', 'The system takes a short capture of your face.'],
          ['motion', 'Is this a live person?', 'Photos, screens, masks and altered video should stop here.', 'My research'],
          ['match', 'Whose face is it?', 'The face is compared with the one you registered.'],
          ['pay', 'Payment goes ahead', 'Only if both answers are right.'],
        ] } },
      { heading: 'Two ways to get it wrong',
        text: 'Making the check stricter reduces one mistake but tends to increase the other. A useful system keeps both low.',
        figure: { cells: [
          ['through', 'A fake is let through', 'Someone else pays with your account.'],
          ['refused', 'A real customer is refused', 'You cannot pay, even though it is you.'],
        ] } },
      { heading: 'Where my research fits', text: 'I began by reviewing what other researchers have done to make face payment secure. That review is published and free to read.', link: ['/publications/', 'See the published review'] },
    ] },
];

export const publications = [{
  title: 'Advancing Secure Face Recognition Payment Systems: A Systematic Literature Review',
  authors: ['M. Haswin Anugrah Pratama', 'Achmad Rizal', 'Indrarini Dyah Irawati'],
  venue: 'Information', detail: '16(7), 581, 2025',
  doi: '10.3390/info16070581',
  bibtex: `@article{pratama2025advancing,
  title   = {Advancing Secure Face Recognition Payment Systems: A Systematic Literature Review},
  author  = {Pratama, M. Haswin Anugrah and Rizal, Achmad and Irawati, Indrarini Dyah},
  journal = {Information},
  volume  = {16},
  number  = {7},
  pages   = {581},
  year    = {2025},
  doi     = {10.3390/info16070581}
}`,
}, {
  title: 'Human Parsing for Image-Based Virtual Try-On Using Pix2Pix',
  authors: ['M. Haswin Anugrah Pratama', 'Willy Anugrah Cahyadi', 'Fiky Yosef Suratman'],
  venue: '2022 IEEE International Conference on Internet of Things and Intelligence Systems (IoTaIS)', detail: 'pp. 413–417, 2022',
  doi: '10.1109/IoTaIS56727.2022.9975927',
  bibtex: `@inproceedings{pratama2022human,
  title     = {Human Parsing for Image-Based Virtual Try-On Using {Pix2Pix}},
  author    = {Pratama, M. Haswin Anugrah and Cahyadi, Willy Anugrah and Suratman, Fiky Yosef},
  booktitle = {2022 IEEE International Conference on Internet of Things and Intelligence Systems (IoTaIS)},
  pages     = {413--417},
  year      = {2022},
  doi       = {10.1109/IoTaIS56727.2022.9975927}
}`,
}];

// Public code, listed on the research page.
export const code = [{
  title: 'Face anti-spoofing benchmark', url: 'https://github.com/HaswinPratama/wld-face-pad-benchmark',
  summary: 'Six ways to detect a fake face, compared on five public databases under the same rules. Includes the code, the data splits, the results and pretrained models.',
  tech: 'Python, PyTorch, OpenCV, scikit-learn. MIT licence',
}];

export const dissertation = 'Development of a Unified Face Anti-Spoofing Model with Spatio-Temporal Analysis to Enhance the Security of Face Recognition Payment Systems';

// Projects use the same page layout as the research topics above.
export const projects = [
  { slug: 'document-ocr', title: 'Document OCR for mortgage processing',
    summary: 'Turns images of mortgage application documents, such as ID cards, bank statements and payslips, into structured data.',
    tech: 'OCR, LLMs, API services, Google Cloud, Kubernetes',
    lead: 'A mortgage application comes with a stack of documents. This system reads them and turns them into data that other software can use.',
    sections: [
      { heading: 'From picture to data',
        text: 'A computer sees a scanned document only as an image. Turning it into something useful takes a few steps.',
        figure: { flow: true, cells: [
          ['document', 'A document arrives', 'An ID card, tax card, bank statement or payslip.'],
          ['reading', 'Read the words', 'An OCR model extracts the text from the image.'],
          ['fields', 'Sort them out', 'A language model puts the text into standard fields.'],
          ['handover', 'Pass them on', 'Other applications receive the result through an API.'],
        ] } },
      { heading: 'Why it takes two kinds of model',
        text: 'Reading words and understanding them are different jobs, so each has its own model.',
        figure: { cells: [
          ['words', 'Reading: what does it say?', 'OCR turns a picture into words. It does not know which word is a name and which is a salary.'],
          ['fields', 'Understanding: what does it mean?', 'The language model works out what each piece of text is and gives it the right label.'],
        ] } },
      { heading: 'What I work on', text: 'I develop the OCR models, the language model pipeline and the API services, and deploy them on Google Cloud using Kubernetes.' },
    ] },
  { slug: 'face-verification-ekyc', title: 'Face anti-spoofing and face matching for e-KYC',
    summary: 'Checks that a real, live person is present and that their face matches their identity.',
    tech: 'Deep learning, Android, Jetpack Compose',
    lead: 'e-KYC, or electronic Know Your Customer, is how a bank confirms who you are without meeting you. Your phone camera takes the place of the person at the counter.',
    sections: [
      { heading: 'Two checks, one after the other',
        text: 'Matching a face is not enough, because a photo of you also looks like you. The system first has to know that you are really there.',
        figure: { flow: true, cells: [
          ['verdict', 'Capture', 'The customer’s face is captured on a mobile device.'],
          ['photo', 'Is the person real?', 'Face anti-spoofing separates live faces from fakes.'],
          ['match', 'Is it the right person?', 'Face matching confirms the face belongs to that identity.'],
          ['approved', 'Result', 'The answer goes back to the e-KYC system.'],
        ] } },
      { heading: 'From a model to something people can use',
        text: 'A model that works in the lab is only the start. It has to run inside an app, and keep working after launch.',
        figure: { flow: true, cells: [
          ['network', 'Build the models', 'One for anti-spoofing and one for matching.'],
          ['phone', 'Put them in an app', 'An Android SDK lets apps use the models.'],
          ['watch', 'Keep them healthy', 'Monitoring and fine-tuning improve accuracy, speed and defence against attacks.'],
        ] } },
      { heading: 'What I worked on', text: 'I developed the models, built the Android SDK and a demo app, and led the deployment into production, working with software, business and compliance teams. The same problem is at the centre of my doctoral research.', link: ['/research/face-anti-spoofing/', 'How face anti-spoofing works'] },
    ] },
  { slug: 'sabrina-language-models', title: 'Language models for Sabrina, BRI’s virtual assistant',
    summary: 'Large language models designed, fine-tuned and served for the assistant that BRI offers its customers.',
    tech: 'LLM fine-tuning, vLLM',
    lead: 'Sabrina is the virtual assistant that BRI offers its customers. I worked on language models for it.',
    sections: [
      { heading: 'Teaching a general model a specific job',
        text: 'A large language model has learned from a huge amount of text. It can write fluently, but it still has to be adapted to the job it will do.',
        figure: { flow: true, cells: [
          ['network', 'Start with a model', 'It knows how language works, but not this job.'],
          ['tuned', 'Fine-tune it', 'Further training adapts it to the virtual assistant.'],
          ['together', 'Serve it', 'It runs on software built to handle many requests.'],
          ['chat', 'Put it to work', 'The assistant uses it to reply to people.'],
        ] } },
      { heading: 'Why serving matters',
        text: 'A good answer is less useful if it arrives late. Many people may ask something at the same moment, so how the model runs matters as much as what it knows.',
        figure: { cells: [
          ['queue', 'One at a time', 'Each question waits for the one before it to finish.'],
          ['together', 'Many at once', 'Questions are worked on together, so people wait less. This is what tools like vLLM are for.'],
        ] } },
      { heading: 'What I worked on', text: 'I designed and fine-tuned the models, served them with vLLM, and took them from development to production. I also evaluated new language model techniques and adopted the ones that helped.' },
    ] },
];

// Each entry: [years, title, organisation or detail]. Use \n in the detail for a new line.
export const cv = [
  ['Experience', [
    ['2025 to present', 'Artificial Intelligence Engineer', 'PT Bank Rakyat Indonesia (Persero) Tbk'],
    ['2024 to 2025', 'Machine Learning Engineer', 'PT Bank Rakyat Indonesia (Persero) Tbk'],
    ['2023 to 2024', 'Machine Learning Operations (MLOps) Engineer', 'PT Bank Rakyat Indonesia (Persero) Tbk'],
    ['2022 to 2023', 'Management Trainee, Brilian Future Leader Program', 'PT Bank Rakyat Indonesia (Persero) Tbk'],
  ]],
  ['Education', [
    ['2024 to 2027 (expected)', 'PhD, Electrical Engineering', 'Telkom University\nSpecialization: Mobile and Intelligent Technologies for Sustainable Development\nDissertation: ' + dissertation],
    ['2020 to 2022', 'MEng, Electrical Engineering', 'Telkom University\nGPA: 3.87 / 4.00\nSpecialization: Control and Intelligent Systems\nMaster’s Thesis: Clothes Translation Using Generative Adversarial Network'],
    ['2016 to 2020', 'BE, Electrical Engineering', 'Telkom University\nGPA: 3.82 / 4.00\nSpecialization: Control Systems\nUndergraduate Thesis: Design and Implementation of Dispenser Water Volume Monitoring System Based on Internet of Things'],
  ]],
  ['Teaching and mentoring', [
    ['2025 to present', 'Generative AI Mentor', 'Hacktiv8, MySkill\nPrograms: Maju Bareng AI (AVPN), Accelerate with Llama (Meta), SkillsBuild Developer Initiative (IBM), AI and Automation Bootcamp'],
    ['2025 to present', 'AI Corporate Trainer and Content Developer', 'Hacktiv8\nAI training for corporate teams'],
    ['2022 to 2025', 'Artificial Intelligence Mentor', 'Orbit Future Academy, Startup Campus, Skilvul, Elevaite\nPrograms: Kampus Merdeka MSIB, Samsung Innovation Campus, Elevaite Hackathon'],
    ['2023 to 2024', 'Internet of Things Mentor', 'Skilvul\nProgram: Samsung Innovation Campus'],
  ]],
  ['Skills', [
    ['Computer vision', '', 'Face recognition, face anti-spoofing, face matching, OCR, document AI, GANs'],
    ['Language models', '', 'LLM fine-tuning, vLLM, chatbots and virtual assistants'],
    ['MLOps', '', 'Kubernetes, CI/CD, ML pipelines, model monitoring'],
    ['Programming', '', 'Python, Java, C++, Android (Jetpack Compose), PyTorch, TensorFlow, FastAPI'],
    ['Cloud', '', 'Google Cloud, AWS, Microsoft Azure'],
  ]],
];
