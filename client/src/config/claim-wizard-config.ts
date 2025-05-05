/**
 * ClaimWizardConfig - Configuration for the claim wizard questionnaire
 * 
 * This configuration file defines all questions, validation rules, and data types
 * used in both the form-based wizard and the chat-based assistant. It centralizes
 * the question definitions to ensure consistency across different interfaces.
 * 
 * @module ClaimWizardConfig
 */

import * as z from 'zod';

/**
 * Defines the type of input field to be used for a question
 */
export type QuestionInputType = 
  | 'text'
  | 'date'
  | 'textarea'
  | 'radio'
  | 'checkbox'
  | 'select'
  | 'file';

/**
 * Defines an option for radio, checkbox or select inputs
 */
export interface InputOption {
  id: string;
  label: string;
  value: string;
}

/**
 * Common properties for all question types
 */
interface BaseQuestion {
  id: string;
  label: string;
  description?: string;
  required: boolean;
  type: QuestionInputType;
  placeholder?: string;
  helpText?: string;
  validationError?: string;
}

/**
 * Properties specific to text, date, and textarea inputs
 */
interface TextQuestion extends BaseQuestion {
  type: 'text' | 'date' | 'textarea';
  minLength?: number;
  maxLength?: number;
  rows?: number; // For textarea only
}

/**
 * Properties specific to radio inputs
 */
interface RadioQuestion extends BaseQuestion {
  type: 'radio';
  options: InputOption[];
  defaultValue?: string;
}

/**
 * Properties specific to checkbox inputs
 */
interface CheckboxQuestion extends BaseQuestion {
  type: 'checkbox';
  options: InputOption[];
  minSelected?: number;
}

/**
 * Properties specific to select inputs
 */
interface SelectQuestion extends BaseQuestion {
  type: 'select';
  options: InputOption[];
  defaultValue?: string;
}

/**
 * Properties specific to file uploads
 */
interface FileQuestion extends BaseQuestion {
  type: 'file';
  multiple?: boolean;
  accept?: string;
  maxSize?: number; // in bytes
}

/**
 * Union type of all question types
 */
export type Question = 
  | TextQuestion
  | RadioQuestion
  | CheckboxQuestion
  | SelectQuestion
  | FileQuestion;

/**
 * Represents a step in the wizard with its associated questions
 */
export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
}

/**
 * Configuration for the damage types checkbox group
 */
export const damageTypes = [
  { id: 'exterior', label: 'Karosserieschäden (Beulen, Kratzer, etc.)', value: 'exterior' },
  { id: 'mechanical', label: 'Mechanische Schäden (Motor, Getriebe, etc.)', value: 'mechanical' },
  { id: 'electronic', label: 'Elektronische Schäden', value: 'electronic' },
  { id: 'total', label: 'Totalschaden', value: 'total' },
];

/**
 * Configuration for the injury types checkbox group
 */
export const injuryTypes = [
  { id: 'whiplash', label: 'Halswirbel-/Schleudertrauma', value: 'whiplash' },
  { id: 'bruises', label: 'Prellungen/Blutergüsse', value: 'bruises' },
  { id: 'fractures', label: 'Knochenbrüche', value: 'fractures' },
  { id: 'internal', label: 'Innere Verletzungen', value: 'internal' },
  { id: 'other', label: 'Sonstige Verletzungen', value: 'other' },
];

/**
 * Configuration for treatment options
 */
export const treatmentOptions = [
  { id: 'none', label: 'Keine Behandlung', value: 'none' },
  { id: 'ambulant', label: 'Ambulante Behandlung', value: 'ambulant' },
  { id: 'hospital', label: 'Krankenhausaufenthalt', value: 'hospital' },
];

/**
 * Comprehensive configuration of the entire wizard
 * Each step contains the questions relevant to that step
 */
export const wizardSteps: WizardStep[] = [
  {
    id: 'accident-info',
    title: 'Unfalldaten',
    questions: [
      {
        id: 'accidentDate',
        label: 'Wann ist der Unfall passiert?',
        type: 'date',
        required: true,
        validationError: 'Bitte geben Sie das Datum des Unfalls an',
      },
      {
        id: 'accidentLocation',
        label: 'Wo ist der Unfall passiert?',
        type: 'text',
        required: true,
        placeholder: 'Straße, PLZ, Ort',
        validationError: 'Bitte geben Sie den Unfallort an',
      },
      {
        id: 'accidentDescription',
        label: 'Kurze Beschreibung des Unfallhergangs',
        type: 'textarea',
        required: false,
        rows: 3,
      },
    ],
  },
  {
    id: 'parties-involved',
    title: 'Beteiligte',
    questions: [
      {
        id: 'userRole',
        label: 'Ihre Rolle im Unfall',
        type: 'radio',
        required: true,
        options: [
          { id: 'driver', label: 'Fahrer', value: 'driver' },
          { id: 'passenger', label: 'Mitfahrer/Beifahrer', value: 'passenger' },
          { id: 'pedestrian', label: 'Fußgänger/Radfahrer', value: 'pedestrian' },
        ],
        defaultValue: 'driver',
      },
      {
        id: 'opponentVehicle',
        label: 'Fahrzeug des Unfallgegners',
        type: 'select',
        required: true,
        options: [
          { id: 'car', label: 'PKW', value: 'car' },
          { id: 'truck', label: 'LKW/Transporter', value: 'truck' },
          { id: 'motorcycle', label: 'Motorrad', value: 'motorcycle' },
          { id: 'bicycle', label: 'Fahrrad', value: 'bicycle' },
          { id: 'other', label: 'Sonstiges', value: 'other' },
        ],
        validationError: 'Bitte wählen Sie das Fahrzeug des Unfallgegners',
      },
      {
        id: 'vehicleCount',
        label: 'Anzahl der beteiligten Fahrzeuge',
        type: 'radio',
        required: true,
        options: [
          { id: 'vehicles-2', label: '2 Fahrzeuge', value: '2' },
          { id: 'vehicles-more', label: 'Mehr als 2 Fahrzeuge', value: 'more' },
        ],
        defaultValue: '2',
      },
    ],
  },
  {
    id: 'insurance-info',
    title: 'Versicherung',
    questions: [
      {
        id: 'ownInsurance',
        label: 'Ihre KFZ-Versicherung',
        type: 'text',
        required: false,
        placeholder: 'Name Ihrer Versicherung',
      },
      {
        id: 'ownPolicyNumber',
        label: 'Ihre Versicherungsnummer (falls bekannt)',
        type: 'text',
        required: false,
        placeholder: 'Optional',
      },
      {
        id: 'opponentInsurance',
        label: 'Versicherung des Unfallgegners (falls bekannt)',
        type: 'text',
        required: false,
        placeholder: 'Optional',
      },
      {
        id: 'policeReport',
        label: 'Wurde ein Polizeibericht aufgenommen?',
        type: 'radio',
        required: true,
        options: [
          { id: 'police-yes', label: 'Ja', value: 'yes' },
          { id: 'police-no', label: 'Nein', value: 'no' },
        ],
        defaultValue: 'no',
      },
    ],
  },
  {
    id: 'vehicle-damage',
    title: 'Schäden',
    questions: [
      {
        id: 'damageTypes',
        label: 'Art der Schäden an Ihrem Fahrzeug',
        type: 'checkbox',
        required: true,
        options: damageTypes,
        minSelected: 1,
        validationError: 'Bitte wählen Sie mindestens einen Schadenstyp',
      },
      {
        id: 'damageEstimate',
        label: 'Geschätzter Schadensumfang',
        type: 'select',
        required: true,
        options: [
          { id: 'minor', label: 'Leichter Schaden (unter 1.000€)', value: 'minor' },
          { id: 'medium', label: 'Mittlerer Schaden (1.000€ - 5.000€)', value: 'medium' },
          { id: 'major', label: 'Schwerer Schaden (über 5.000€)', value: 'major' },
          { id: 'unknown', label: 'Kann ich nicht einschätzen', value: 'unknown' },
        ],
        validationError: 'Bitte wählen Sie den geschätzten Schadensumfang',
      },
    ],
  },
  {
    id: 'injuries',
    title: 'Verletzungen',
    questions: [
      {
        id: 'injuries',
        label: 'Wurden Sie oder andere Insassen verletzt?',
        type: 'radio',
        required: true,
        options: [
          { id: 'injuries-yes', label: 'Ja', value: 'yes' },
          { id: 'injuries-no', label: 'Nein', value: 'no' },
        ],
        defaultValue: 'no',
      },
      {
        id: 'injuryTypes',
        label: 'Art der Verletzungen',
        type: 'checkbox',
        required: false,
        options: injuryTypes,
      },
      {
        id: 'treatment',
        label: 'Ärztliche Behandlung',
        type: 'radio',
        required: false,
        options: treatmentOptions,
        defaultValue: 'none',
      },
    ],
  },
  {
    id: 'photos',
    title: 'Fotos',
    questions: [
      {
        id: 'photos',
        label: 'Fotos hochladen (optional)',
        description: 'Fotos können helfen, Ihren Fall besser zu bewerten. Laden Sie Bilder vom Unfallort, den Fahrzeugen oder den Schäden hoch.',
        type: 'file',
        required: false,
        multiple: true,
        accept: 'image/*',
        maxSize: 10485760, // 10 MB in bytes
      },
      {
        id: 'dataConsent',
        label: 'Ich stimme zu, dass meine Daten gemäß der Datenschutzerklärung verarbeitet werden, um meine Anfrage zu bearbeiten.',
        type: 'checkbox',
        required: true,
        options: [{ id: 'consent', label: '', value: 'true' }],
        validationError: 'Sie müssen der Datenverarbeitung zustimmen, um fortzufahren',
      },
    ],
  },
];

/**
 * Helper function to get a flat array of all questions across all steps
 * @returns Array of all questions
 */
export function getAllQuestions(): Question[] {
  return wizardSteps.flatMap(step => step.questions);
}

/**
 * Helper function to get a question by its ID
 * @param id The question ID to find
 * @returns The question object or undefined if not found
 */
export function getQuestionById(id: string): Question | undefined {
  return getAllQuestions().find(q => q.id === id);
}

/**
 * Helper function to get all questions for a specific step
 * @param stepId The step ID to find questions for
 * @returns Array of questions for the specified step
 */
export function getQuestionsForStep(stepId: string): Question[] {
  const step = wizardSteps.find(s => s.id === stepId);
  return step ? step.questions : [];
}

/**
 * Generates a Zod schema for validation based on the wizard configuration
 * @returns A Zod schema object for form validation
 */
export function generateValidationSchema() {
  const schemaMap: Record<string, any> = {};

  getAllQuestions().forEach(question => {
    let schema: any;

    switch (question.type) {
      case 'text':
      case 'textarea':
        schema = question.required
          ? z.string().min(question.minLength || 1, question.validationError)
          : z.string().optional();
        break;
      case 'date':
        schema = question.required
          ? z.string().min(1, question.validationError)
          : z.string().optional();
        break;
      case 'radio':
        if (question.id === 'userRole') {
          schema = z.enum(['driver', 'passenger', 'pedestrian']);
        } else if (question.id === 'vehicleCount') {
          schema = z.enum(['2', 'more']);
        } else if (question.id === 'policeReport' || question.id === 'injuries') {
          schema = z.enum(['yes', 'no']);
        } else if (question.id === 'treatment') {
          schema = z.enum(['none', 'ambulant', 'hospital']).optional();
        }
        break;
      case 'checkbox':
        if (question.id === 'dataConsent') {
          schema = z.literal(true, {
            errorMap: () => ({ message: question.validationError || 'Zustimmung erforderlich' }),
          });
        } else {
          schema = question.required
            ? z.array(z.string()).min(question.minSelected || 1, question.validationError)
            : z.array(z.string()).optional();
        }
        break;
      case 'select':
        schema = question.required
          ? z.string().min(1, question.validationError)
          : z.string().optional();
        break;
      case 'file':
        // Files are handled separately in React as they can't be serialized to JSON
        schema = z.any().optional();
        break;
    }

    if (schema) {
      schemaMap[question.id] = schema;
    }
  });

  return z.object(schemaMap);
}

/**
 * Get initial form values based on wizard configuration
 * @returns Object with default values for all form fields
 */
export function getInitialFormValues(): Record<string, any> {
  const initialValues: Record<string, any> = {};

  getAllQuestions().forEach(question => {
    switch (question.type) {
      case 'text':
      case 'date':
      case 'textarea':
        initialValues[question.id] = '';
        break;
      case 'radio':
        if (question.defaultValue) {
          initialValues[question.id] = question.defaultValue;
        } else if (question.options && question.options.length > 0) {
          initialValues[question.id] = question.options[0].value;
        }
        break;
      case 'checkbox':
        if (question.id === 'dataConsent') {
          initialValues[question.id] = false;
        } else {
          initialValues[question.id] = [];
        }
        break;
      case 'select':
        initialValues[question.id] = question.defaultValue || '';
        break;
    }
  });

  return initialValues;
}

/**
 * List of chat prompts corresponding to the form questions
 * Used by the chat assistant to gather the same information.
 * The chat assistant will bundle these into efficient multi-question messages.
 */
export const chatPrompts: Record<string, string> = {
  accidentDate: 'Wann ist der Unfall passiert?',
  accidentLocation: 'Wo ist der Unfall passiert?',
  accidentDescription: 'Können Sie mir kurz beschreiben, wie der Unfall passiert ist?',
  userRole: 'Waren Sie Fahrer, Beifahrer oder Fußgänger/Radfahrer bei dem Unfall?',
  opponentVehicle: 'Um welche Art von Fahrzeug handelte es sich bei dem anderen Unfallbeteiligten?',
  vehicleCount: 'Waren nur zwei Fahrzeuge am Unfall beteiligt oder mehr?',
  ownInsurance: 'Bei welcher Versicherung sind Sie versichert?',
  ownPolicyNumber: 'Kennen Sie Ihre Versicherungsnummer?',
  opponentInsurance: 'Kennen Sie die Versicherung des Unfallgegners?',
  policeReport: 'Wurde ein Polizeibericht aufgenommen?',
  damageTypes: 'Welche Art von Schäden hat Ihr Fahrzeug erlitten?',
  damageEstimate: 'Wie hoch schätzen Sie den Schaden an Ihrem Fahrzeug ein?',
  injuries: 'Wurden Sie oder andere Insassen bei dem Unfall verletzt?',
  injuryTypes: 'Welche Art von Verletzungen wurden erlitten?',
  treatment: 'Wurde eine ärztliche Behandlung in Anspruch genommen?',
};

/**
 * Groups chat prompts into three efficient question bundles
 * This enables the assistant to collect information more efficiently
 */
export const chatPromptGroups = [
  // Group 1: Basic accident information
  {
    groupName: 'Basis-Unfallinformationen',
    questions: [
      'accidentDescription',
      'accidentDate',
      'accidentLocation',
      'userRole',
      'opponentVehicle',
      'vehicleCount'
    ]
  },
  // Group 2: Insurance and damages
  {
    groupName: 'Versicherung und Schäden',
    questions: [
      'ownInsurance',
      'opponentInsurance',
      'policeReport',
      'damageTypes',
      'damageEstimate'
    ]
  },
  // Group 3: Injuries and consent
  {
    groupName: 'Verletzungen und Abschluss',
    questions: [
      'injuries',
      'injuryTypes',
      'treatment',
      'dataConsent'
    ]
  }
];

export default wizardSteps;