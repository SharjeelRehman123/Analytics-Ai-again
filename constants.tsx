
import { Course, Question, QuestionType, QuestionCategory, AnswerFormat, SlideContentType, Dataset } from './types';

// Mock Datasets
export const MOCK_DATASETS: Dataset[] = [
  {
    id: 'ds1',
    name: 'Student_Grades.sav',
    description: 'Exam scores for 30 students across 3 different teaching methods.',
    columns: ['Student_ID', 'Method', 'Math_Score', 'History_Score'],
    data: [
      { Student_ID: 1, Method: 'Visual', Math_Score: 85, History_Score: 78 },
      { Student_ID: 2, Method: 'Auditory', Math_Score: 92, History_Score: 88 },
      { Student_ID: 3, Method: 'Kinesthetic', Math_Score: 76, History_Score: 82 },
      { Student_ID: 4, Method: 'Visual', Math_Score: 88, History_Score: 75 },
      { Student_ID: 5, Method: 'Auditory', Math_Score: 90, History_Score: 89 },
    ]
  },
  {
    id: 'ds2',
    name: 'Plant_Growth.sav',
    description: 'Growth in cm of plants under different sunlight conditions.',
    columns: ['Plant_ID', 'Sunlight_Hours', 'Water_Type', 'Growth_CM'],
    data: [
      { Plant_ID: 101, Sunlight_Hours: 4, Water_Type: 'Tap', Growth_CM: 12.5 },
      { Plant_ID: 102, Sunlight_Hours: 6, Water_Type: 'Tap', Growth_CM: 15.2 },
      { Plant_ID: 103, Sunlight_Hours: 8, Water_Type: 'Distilled', Growth_CM: 18.1 },
    ]
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'SPSS Fundamentals',
    description: 'The complete beginner guide to IBM SPSS Statistics. Learn data entry, variable definition, and basic descriptive statistics.',
    price: 'PKR 4,500',
    duration: '4 Weeks',
    eligibility: 'Undergraduates & Beginners',
    titleImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
    showcaseImageUrls: [
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1543286386-2e659306cd6c?q=80&w=800&auto=format&fit=crop'
    ],
    modules: [
      {
        id: 'm1',
        title: 'Introduction to SPSS Interface',
        description: 'Basics of the interface and data entry.',
        topics: [
          {
            id: 't1',
            title: 'The Data View vs Variable View',
            revisionItems: [
                {
                    id: 'r1',
                    type: 'KEY_POINTS',
                    title: 'Interface Summary',
                    content: '• Data View: Looks like Excel, each row is a case.\n• Variable View: Define properties (Name, Type, Label).\n• Output Window: Where results appear.'
                },
                {
                    id: 'r2',
                    type: 'MINDMAP',
                    title: 'Workflow Diagram',
                    imageUrl: 'https://via.placeholder.com/600x400?text=Workflow+Diagram'
                }
            ],
            slides: [
              {
                id: 's1',
                orderIndex: 1,
                blocks: [
                  { id: 'b1', type: SlideContentType.TEXT, content: 'SPSS has two main tabs at the bottom left of the window: Data View and Variable View.' },
                  { id: 'b2', type: SlideContentType.IMAGE, content: 'Data View', imageUrl: 'https://picsum.photos/800/400?grayscale', imageCaption: 'The toggle tabs in the bottom left corner.' },
                  { id: 'b3', type: SlideContentType.TIP, content: 'Always define your variables in Variable View before entering data in Data View.' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'm2',
        title: 'T-Tests & Group Comparisons',
        description: 'Comparing means between groups.',
        topics: [
          {
            id: 't2',
            title: 'Independent Samples T-Test',
            revisionItems: [
                {
                    id: 'r3',
                    type: 'KEY_POINTS',
                    title: 'When to use T-Test',
                    content: '• Comparing 2 separate groups.\n• DV must be continuous.\n• IV must be categorical (2 levels).'
                }
            ],
            slides: [
              {
                id: 's2',
                orderIndex: 1,
                blocks: [
                  { id: 'b1', type: SlideContentType.TEXT, content: 'Use this test when comparing the means of two independent groups (e.g., Treatment vs Control).' },
                  { id: 'b2', type: SlideContentType.STEP_LIST, content: 'Steps', listItems: ['Go to Analyze > Compare Means > Independent-Samples T Test', 'Move your dependent variable into the "Test Variable(s)" box', 'Move your grouping variable into the "Grouping Variable" box', 'Click "Define Groups" to specify the codes (e.g., 0 and 1)'] }
                ]
              },
              {
                id: 's3',
                orderIndex: 2,
                blocks: [
                  { id: 'b3', type: SlideContentType.WARNING, content: 'Do not confuse this with the Paired Samples T-Test, which is for the SAME group measured twice.' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'm3',
        title: 'Analysis of Variance (ANOVA)',
        description: 'Comparing means across three or more groups.',
        topics: [
          {
            id: 't3',
            title: 'One-Way ANOVA Assumptions',
            revisionItems: [],
            slides: [
              {
                id: 's4',
                orderIndex: 1,
                blocks: [
                    { id: 'b1', type: SlideContentType.TEXT, content: 'Before running ANOVA, check these assumptions:'},
                    { id: 'b2', type: SlideContentType.STEP_LIST, content: 'Checklist', listItems: ['Independence of observations', 'Normal distribution of residuals', 'Homogeneity of variances (Levene\'s Test)']},
                    { id: 'b3', type: SlideContentType.TIP, content: 'If Levene\'s test is significant (p < .05), assume equal variances is violated.'}
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'c2',
    title: 'Advanced Regression Analysis',
    description: 'Master linear and logistic regression models. Ideal for thesis students and researchers.',
    price: 'PKR 6,000',
    duration: '6 Weeks',
    eligibility: 'Postgraduates',
    titleImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop',
    showcaseImageUrls: [],
    modules: [
      { id: 'm2_1', title: 'Simple Linear Regression', description: '', topics: [] },
      { id: 'm2_2', title: 'Multiple Regression Assumptions', description: '', topics: [] },
      { id: 'm2_3', title: 'Binary Logistic Regression', description: '', topics: [] }
    ]
  }
];

// Mock Questions
export const MOCK_QUESTIONS: Question[] = [
  {
    id: 'q1',
    type: QuestionType.GUIDED,
    category: QuestionCategory.MID_MODULE,
    topicId: 't2', // Linked to T-Tests topic
    format: AnswerFormat.SINGLE_CHOICE,
    title: 'Choosing the right test',
    description: 'You want to compare the average math scores of students who learned via "Visual" methods vs "Auditory" methods. Which test should you use?',
    datasetId: 'ds1',
    difficulty: 'EASY',
    options: [
      { id: 'opt1', label: 'Paired Samples T-Test', isCorrect: false },
      { id: 'opt2', label: 'Independent Samples T-Test', isCorrect: true },
      { id: 'opt3', label: 'One-Way ANOVA', isCorrect: false },
    ],
    hints: ['Are the groups related or separate?', 'How many groups are there?'],
    images: [],
    explanation: 'Since you have two distinct, independent groups of students (Visual vs Auditory) and one continuous outcome (Math Score), an Independent Samples T-Test is appropriate. ANOVA would also work but is overkill for 2 groups.',
  },
  {
    id: 'q2',
    type: QuestionType.SIMULATION,
    category: QuestionCategory.POST_MODULE,
    moduleId: 'm3', // Linked to ANOVA Module
    format: AnswerFormat.MULTI_CHOICE,
    title: 'Interpreting Output',
    description: 'Look at the provided dataset "Plant_Growth". You run a One-Way ANOVA to compare growth across sunlight hours. The Output table shows a Sig. value of 0.032. What do you conclude?',
    datasetId: 'ds2',
    difficulty: 'MEDIUM',
    options: [
      { id: 'o1', label: 'Reject the null hypothesis; there is a significant difference.', isCorrect: true },
      { id: 'o2', label: 'Fail to reject the null hypothesis; groups are the same.', isCorrect: false },
      { id: 'o3', label: 'The test is inconclusive.', isCorrect: false },
    ],
    hints: ['Compare the p-value to alpha = 0.05'],
    images: [],
    explanation: 'A p-value (Sig.) of 0.032 is less than the standard alpha of 0.05. Therefore, we reject the null hypothesis and conclude that Sunlight Hours likely affect growth.',
  },
  {
    id: 'q3',
    type: QuestionType.SIMULATION,
    category: QuestionCategory.MEGA_QUIZ, // Added Mega Quiz question
    format: AnswerFormat.SINGLE_CHOICE,
    title: 'Comprehensive: ANOVA vs T-Test',
    description: 'You have a dataset with 5 different treatment groups. Which test allows you to compare means across all 5 groups simultaneously without inflating Type I error?',
    difficulty: 'HARD',
    options: [
      { id: 'm1', label: 'Multiple Independent T-Tests', isCorrect: false },
      { id: 'm2', label: 'One-Way ANOVA', isCorrect: true },
      { id: 'm3', label: 'Chi-Square Test', isCorrect: false }
    ],
    hints: ['Think about "Analysis of Variance"'],
    images: [],
    explanation: 'Running multiple T-Tests increases the chance of a false positive (Type I error). ANOVA is designed to handle 3+ groups in a single analysis.'
  }
];