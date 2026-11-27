export type Paper = {
  year: number
  title: string
  /** auteurs ; celui qui contient "Kambire" est mis en gras */
  authors: string[]
  doi: string
  /** titre du volume (actes) */
  venue: string
  /** collection */
  series: string
  abstract?: string
}

/** ORCID : https://orcid.org/0009-0006-2279-9150 */
export const ORCID = 'https://orcid.org/0009-0006-2279-9150'

// Importé depuis l'API publique ORCID, volumes vérifiés via Crossref — à réimporter quand de nouveaux travaux paraissent.
// NB : l'abstract SHTI230777 est tronqué à la source (ORCID et Crossref s'arrêtent au même endroit).
export const papers: Paper[] = [
  {
    "year": 2025,
    "title": "Input System for a GPT Model Simulating Doctor–Patient Interactions During Medical Consultation",
    "authors": [
      "Kambire J.G.",
      "Barro G.S.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI251562",
    "venue": "Good Evaluation – Better Digital Health",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "The introduction of the Licence-Master-Doctorate (LMD) system in African higher education has significantly reshaped university organization, particularly in health-related fields, by exacerbating structural challenges such as the shortage of faculty and inadequate infrastructure. In this context, the present work aims to construct a structured dialogical corpus designed for the training of a customized GPT-2 model, with the goal of simulating medical consultations and supporting the training of medical students. The methodology combines the use of reliable medical sources, the controlled generation of dialogues using existing artificial intelligence systems, and role-playing exercises involving medical students, with detailed annotation of clinical, emotional, and behavioral metadata. The final corpus comprises over 36 million tokens for pre-training and more than 8,326 simulated dialogues for fine-tuning, covering the most prevalent pathologies in Burkina Faso. This multilingual and culturally contextualized approach represents a significant departure from dominant Western corpora, laying the groundwork for a medical conversational model adapted to African realities. While the model is still in training, the complete results will be presented at a later stage. Nevertheless, the collected data already constitute a valuable resource for the development of realistic, diverse, and reusable educational simulators across various medical training contexts."
  },
  {
    "year": 2025,
    "title": "Designing a Custom GPT Model for Medical Dialogue Simulation",
    "authors": [
      "Kambire J.G.",
      "Barro G.S.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI250663",
    "venue": "Global Healthcare Transformation in the Era of Artificial Intelligence and Informatics",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "The introduction of the Licence-Master-Doctorate (LMD) system in Africa, particularly in Burkina Faso, has created challenges for medical training due to a lack of infrastructure and personnel. This study develops a custom GPT model for medical dialogue simulation, overcoming the limitations of a previous MLP model. A structured dataset was designed, grouping diseases into modules and defining patient profiles. An open-source GPT-2 model was modified and trained, with user interaction facilitated through an API. After initial training, the model showed promising results, indicating stable learning. This model offers better context management and customization suited for medical dialogues. Future improvements include expanding to other pathologies and optimizing performance for effective integration into medical training in Africa."
  },
  {
    "year": 2025,
    "title": "Creation of an Animated 3D Model for the Design of an African Virtual Patient",
    "authors": [
      "Kambire J.G.",
      "Barro G.S.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI250139",
    "venue": "Envisioning the Future of Health Informatics and Digital Health",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "With a view to designing a medical tele-education platform incorporating a teleconsultation simulator, our research initially involved designing a 3D model of a virtual patient. To do this, we first carried out a literature review of existing work and a review of the literature on 3D modeling and animation. Next, we made a selection of modeling and animation tools, materials and techniques. Finally, we drew up scenarios for the signs and symptoms of the diseases we selected for the animation of the character in our study. The result was a 3D model with a skeleton for animation."
  },
  {
    "year": 2025,
    "title": "Conception of an Intelligent Chatbot for Creation of an African Virtual Patient",
    "authors": [
      "Kambire J.G.",
      "Barro G.S.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI250040",
    "venue": "Envisioning the Future of Health Informatics and Digital Health",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "Medical and paramedical training is still a major issue in Africa, given the growing needs that contrast with the shortage of teachers, hospitals and educational facilities. The aim of the present work is to design an artificial intelligence that enables a virtual patient to hold a conversation with a doctor or a student. To achieve this, we first carried out a literature review on the various approaches to designing artificial intelligence of this type. Next, we selected the tools needed to develop the intelligent model. Finally, we developed and trained our intelligent model to hold a conversation with a healthcare professional during a medical consultation."
  },
  {
    "year": 2024,
    "title": "Design and Integration of an Intelligent Agent to a Telemedicine Platform, for the Translation of Exchanges Between Doctor and Patient During Teleconsultation: Methodology of Design and Technological Choices",
    "authors": [
      "Kambire J.G.",
      "Barro G.S.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI240484",
    "venue": "Digital Health and Informatics Innovations for Sustainable Health Care Systems",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "After having designed and implemented a telemedicine solution equipped with a video presence tool for teleconsultation and tele-expertise and in order to obtain a faithful communication between healthcare professional and patient despite language differences, our study was to perform a literary review on the various existing works and to perform analysis on the different types of neural network for designing an voice intelligent agent for translation during exchanges between doctor and patient during teleconsultation and make tool choices for its development."
  },
  {
    "year": 2023,
    "title": "Setting up a Video Transmission Tool for Teleconsultation and Tele-Expertise in an African Context: Case of Burkina Faso",
    "authors": [
      "Barro G.S.",
      "Kambire J.G.",
      "Kantagba Y.M.K.",
      "Karambiri D.",
      "Ouattara T.A.",
      "Ougda C.N.",
      "Staccini P."
    ],
    "doi": "10.3233/SHTI230777",
    "venue": "Telehealth Ecosystems in Practice",
    "series": "Studies in Health Technology and Informatics",
    "abstract": "Since the COVID-19 health crisis, telemedicine has received a lot of attention around the world. Following attempts to set up a telemedicine system, in particular teleconsultation and teleexpertise, which proved inconclusive in Burkina, we have seen several technologies and tools that could enable the implementation of a telemedicine solution that meets the realities of Burkina Faso. The results of the study of the existing system and interviews with health professionals have made it possible to design a telemedicine platform combining a scalable video-transmission tool adapted to the country’s health system"
  }
]

export const papersByYear = () => {
  const map = new Map<number, Paper[]>()
  for (const p of papers) map.set(p.year, [...(map.get(p.year) ?? []), p])
  return [...map.entries()].sort(([a], [b]) => b - a)
}
