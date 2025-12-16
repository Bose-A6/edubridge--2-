import { QuizQuestion, UserStats, VideoItem } from './types';

export const MOCK_STATS: UserStats = {
  totalQuizzesTaken: 0,
  averageScore: 0,
  videosWatched: 0,
  masteryByTopic: [],
  recentActivity: [],
};

export const MOCK_VIDEOS: VideoItem[] = [
  // C Programming (Updated)
  {
    id: 'fmSnLiAv-zc',
    title: 'C Programming for Beginners',
    description: 'Learn C programming from scratch with this comprehensive tutorial.',
    url: 'https://www.youtube.com/watch?v=fmSnLiAv-zc',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/fmSnLiAv-zc/hqdefault.jpg',
    topic: 'C Programming'
  },
  // Data Structure (Converted from 'How to learn to code...')
  {
    id: 'RBSGKlAvoiM',
    title: 'Data Structures and Algorithms for Beginners',
    description: 'Master the fundamentals of data structures and algorithms.',
    url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/RBSGKlAvoiM/hqdefault.jpg',
    topic: 'Data Structure'
  },
  // Frontend (Converted from 'Introduction to Programming...')
  {
    id: 'WG5ikvJ2TKA',
    title: 'Frontend Web Development - Full Course',
    description: 'Become a frontend developer with this complete course.',
    url: 'https://www.youtube.com/watch?v=WG5ikvJ2TKA',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/WG5ikvJ2TKA/hqdefault.jpg',
    topic: 'Frontend'
  },
  {
    id: 'G3e-cpL7ofc',
    title: 'HTML & CSS Full Course - Beginner to Pro',
    description: 'Learn HTML and CSS from scratch to build beautiful websites.',
    url: 'https://www.youtube.com/watch?v=G3e-cpL7ofc',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/G3e-cpL7ofc/hqdefault.jpg',
    topic: 'Web Development'
  },
  {
    id: 'EerdGm-ehJQ',
    title: 'JavaScript Tutorial for Beginners',
    description: 'Master the basics of JavaScript, the language of the web.',
    url: 'https://www.youtube.com/watch?v=EerdGm-ehJQ',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/EerdGm-ehJQ/hqdefault.jpg',
    topic: 'JavaScript'
  },
  // Springboot (Converted from 'Python for Beginners...')
  {
    id: '9SGDpanrc8U',
    title: 'Spring Boot Tutorial for Beginners',
    description: 'Learn how to build applications with Spring Boot.',
    url: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/9SGDpanrc8U/hqdefault.jpg',
    topic: 'Springboot'
  },
  {
    id: 'nqB3qAtDLKU',
    title: 'Java for Beginners - Full Course',
    description: 'Learn Java programming with this complete course for beginners.',
    url: 'https://www.youtube.com/watch?v=nqB3qAtDLKU',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/nqB3qAtDLKU/hqdefault.jpg',
    topic: 'Java'
  },
  // Git and Github (Converted from 'C++ Programming...')
  {
    id: 'RGOj5yH7evk',
    title: 'Git and GitHub for Beginners - Crash Course',
    description: 'Learn the basics of Git and GitHub for version control.',
    url: 'https://www.youtube.com/watch?v=RGOj5yH7evk',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/RGOj5yH7evk/hqdefault.jpg',
    topic: 'Git and Github'
  },
  // General Education Videos
  {
    id: '39LMefHPNSw',
    title: 'Importance of Studies | English Moral Story',
    description: 'An engaging story highlighting the value of education.',
    url: 'https://www.youtube.com/watch?v=39LMefHPNSw',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/39LMefHPNSw/hqdefault.jpg',
    topic: 'Moral Story'
  },
  {
    id: '3-17ItgIOGE',
    title: 'Study Tips & Motivation',
    description: 'Get motivated and learn how to study smarter, not harder.',
    url: 'https://www.youtube.com/watch?v=3-17ItgIOGE',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/3-17ItgIOGE/hqdefault.jpg',
    topic: 'Study Skills'
  },
  // Python (Converted from 'Focus Music...')
  {
    id: 'rfscVS0vtbw',
    title: 'Python Tutorial for Beginners - Full Course',
    description: 'Learn Python programming from scratch.',
    url: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/rfscVS0vtbw/hqdefault.jpg',
    topic: 'Python'
  },
  // Java (Converted from 'Effective Learning Strategies')
  {
    id: 'eIrMbAQSU34',
    title: 'Java Programming for Beginners',
    description: 'Another great resource for learning Java programming.',
    url: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/eIrMbAQSU34/hqdefault.jpg',
    topic: 'Java'
  },
  // Basic Maths
  {
    id: 'F0X5xY_2c-c',
    title: 'Basic Maths',
    description: 'Brush up on your basic mathematics skills with this comprehensive guide.',
    url: 'https://www.youtube.com/watch?v=F0X5xY_2c-c',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/F0X5xY_2c-c/hqdefault.jpg',
    topic: 'Basic Maths'
  },
  // Solar System (Converted from 'Time Management...')
  {
    id: 'libKVRa01L8',
    title: 'Solar System 101 | National Geographic',
    description: 'Explore our solar system in this educational video.',
    url: 'https://www.youtube.com/watch?v=libKVRa01L8',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/libKVRa01L8/hqdefault.jpg',
    topic: 'Solar System'
  },
  {
    id: '_ZizKQqHNgI',
    title: 'Science of Learning',
    description: 'Understanding how the brain learns new information.',
    url: 'https://www.youtube.com/watch?v=_ZizKQqHNgI',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/_ZizKQqHNgI/hqdefault.jpg',
    topic: 'Science'
  },
  // Nature (Converted from 'Math Tricks...')
  {
    id: 'BHACKCNDMW8',
    title: 'The Most Beautiful Places in the World',
    description: 'Relax and learn about nature\'s wonders.',
    url: 'https://www.youtube.com/watch?v=BHACKCNDMW8',
    isGenerated: false,
    thumbnail: 'https://img.youtube.com/vi/BHACKCNDMW8/hqdefault.jpg',
    topic: 'Nature'
  }
];

export const MOCK_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Mathematics',
    question: 'If 2x + 5 = 13, what is the value of x?',
    options: ['3', '4', '5', '6'],
    correctAnswer: 1,
    explanation: 'Subtract 5 from both sides: 2x = 8. Divide by 2: x = 4.',
  },
  {
    id: 2,
    topic: 'Physics',
    question: 'Which of Newton\'s laws states that for every action, there is an equal and opposite reaction?',
    options: ['First Law', 'Second Law', 'Third Law', 'Law of Gravitation'],
    correctAnswer: 2,
    explanation: 'Newton\'s Third Law states that forces always occur in pairs.',
  },
  {
    id: 3,
    topic: 'History',
    question: 'Who was the first President of the United States?',
    options: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'],
    correctAnswer: 2,
    explanation: 'George Washington served as the first president from 1789 to 1797.',
  },
  {
    id: 4,
    topic: 'Biology',
    question: 'What is the powerhouse of the cell?',
    options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
    correctAnswer: 1,
    explanation: 'Mitochondria are responsible for generating most of the cell\'s supply of adenosine triphosphate (ATP).',
  },
  {
    id: 5,
    topic: 'Chemistry',
    question: 'What is the chemical symbol for Gold?',
    options: ['Au', 'Ag', 'Fe', 'Hg'],
    correctAnswer: 0,
    explanation: 'Au comes from the Latin word for gold, "Aurum".',
  }
];