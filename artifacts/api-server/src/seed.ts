import { db, studentsTable, coursesTable } from "@workspace/db";

async function seed() {
  console.log("Seeding database...");

  // Check if already seeded
  const existingStudents = await db.select().from(studentsTable).limit(1);
  if (existingStudents.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  // Seed Students
  await db.insert(studentsTable).values([
    {
      name: "Aisha Rahman",
      age: 23,
      educationLevel: "Undergraduate",
      subject: "Machine Learning",
      currentLevel: "Intermediate",
      goal: "Master ML fundamentals and build production-grade models for financial forecasting",
      examDate: "2026-07-15",
      weakTopics: ["Regularization", "Overfitting", "Hyperparameter Tuning"],
      previousScores: [62, 68, 74, 71],
      preferredLearningStyle: "Visual",
      availableStudyHoursPerWeek: 15,
    },
    {
      name: "Bilal Karimi",
      age: 26,
      educationLevel: "Graduate",
      subject: "Deep Learning",
      currentLevel: "Advanced",
      goal: "Research-level understanding of transformers and attention mechanisms for NLP applications",
      examDate: "2026-08-30",
      weakTopics: ["Memory Networks", "Positional Encoding", "Multi-head Attention"],
      previousScores: [78, 82, 79, 88],
      preferredLearningStyle: "Reading-Writing",
      availableStudyHoursPerWeek: 20,
    },
    {
      name: "Fatima Al-Sayed",
      age: 21,
      educationLevel: "Undergraduate",
      subject: "Natural Language Processing",
      currentLevel: "Beginner",
      goal: "Understand the fundamentals of NLP to build a smart chatbot for my startup",
      examDate: null,
      weakTopics: ["Tokenization", "Embeddings", "Sequence Models", "BERT Fine-tuning"],
      previousScores: [55, 60, 58],
      preferredLearningStyle: "Kinesthetic",
      availableStudyHoursPerWeek: 10,
    },
    {
      name: "Omar Hassan",
      age: 29,
      educationLevel: "Postgraduate",
      subject: "Machine Learning",
      currentLevel: "Advanced",
      goal: "Publish research on ML fairness and bias detection in automated decision systems",
      examDate: "2026-06-01",
      weakTopics: ["Bayesian Methods", "Causal Inference"],
      previousScores: [85, 88, 91, 87, 93],
      preferredLearningStyle: "Reading-Writing",
      availableStudyHoursPerWeek: 25,
    },
    {
      name: "Sara Mendez",
      age: 24,
      educationLevel: "Graduate",
      subject: "Deep Learning",
      currentLevel: "Intermediate",
      goal: "Build a career in computer vision for autonomous vehicles",
      examDate: "2026-09-15",
      weakTopics: ["3D CNNs", "Object Detection Architectures", "Segmentation"],
      previousScores: [70, 73, 77, 75],
      preferredLearningStyle: "Visual",
      availableStudyHoursPerWeek: 18,
    },
    {
      name: "Yousef Al-Rashid",
      age: 22,
      educationLevel: "Undergraduate",
      subject: "Natural Language Processing",
      currentLevel: "Intermediate",
      goal: "Build Arabic NLP models for my country's digital transformation initiatives",
      examDate: "2026-10-20",
      weakTopics: ["Cross-lingual Transfer", "Morphological Analysis", "Low-resource NLP"],
      previousScores: [65, 72, 68, 75],
      preferredLearningStyle: "Auditory",
      availableStudyHoursPerWeek: 12,
    },
  ]);

  // Seed Courses
  await db.insert(coursesTable).values([
    {
      title: "Foundations of Machine Learning",
      subject: "Machine Learning",
      description: "A comprehensive introduction to ML covering supervised, unsupervised, and reinforcement learning paradigms with hands-on Python implementation.",
      level: "Beginner",
      totalHours: 40,
      topicCount: 12,
      tags: ["Python", "Scikit-learn", "Statistics"],
      modules: [
        {
          id: "m1",
          title: "Mathematical Foundations",
          topics: [
            { key: "linear-algebra", title: "Linear Algebra for ML" },
            { key: "probability", title: "Probability & Statistics" },
            { key: "calculus", title: "Calculus & Optimization" },
          ],
        },
        {
          id: "m2",
          title: "Supervised Learning",
          topics: [
            { key: "linear-regression", title: "Linear & Logistic Regression" },
            { key: "decision-trees", title: "Decision Trees & Random Forests" },
            { key: "svms", title: "Support Vector Machines" },
          ],
        },
        {
          id: "m3",
          title: "Unsupervised Learning",
          topics: [
            { key: "clustering", title: "K-Means & Hierarchical Clustering" },
            { key: "dimensionality", title: "PCA & Dimensionality Reduction" },
          ],
        },
        {
          id: "m4",
          title: "Model Evaluation",
          topics: [
            { key: "cross-validation", title: "Cross-Validation Strategies" },
            { key: "metrics", title: "Evaluation Metrics & Confusion Matrix" },
            { key: "regularization", title: "Regularization & Hyperparameter Tuning" },
          ],
        },
      ],
    },
    {
      title: "Advanced Machine Learning",
      subject: "Machine Learning",
      description: "Deep dive into ensemble methods, Bayesian inference, and cutting-edge ML research topics for experienced practitioners.",
      level: "Advanced",
      totalHours: 60,
      topicCount: 14,
      tags: ["Bayesian Methods", "Ensemble Learning", "AutoML"],
      modules: [
        {
          id: "m1",
          title: "Ensemble Methods",
          topics: [
            { key: "boosting", title: "Gradient Boosting & XGBoost" },
            { key: "bagging", title: "Bagging & Stacking" },
          ],
        },
        {
          id: "m2",
          title: "Bayesian Machine Learning",
          topics: [
            { key: "bayes-inference", title: "Bayesian Inference" },
            { key: "gaussian-process", title: "Gaussian Processes" },
            { key: "mcmc", title: "MCMC & Variational Inference" },
          ],
        },
        {
          id: "m3",
          title: "Advanced Topics",
          topics: [
            { key: "causal-ml", title: "Causal Inference in ML" },
            { key: "fairness", title: "Fairness & Bias in ML" },
            { key: "automl", title: "AutoML & Neural Architecture Search" },
          ],
        },
      ],
    },
    {
      title: "Deep Learning Fundamentals",
      subject: "Deep Learning",
      description: "Master neural networks from perceptrons to modern architectures including CNNs, RNNs, and the Transformer model.",
      level: "Intermediate",
      totalHours: 50,
      topicCount: 15,
      tags: ["PyTorch", "TensorFlow", "GPU Computing"],
      modules: [
        {
          id: "m1",
          title: "Neural Network Basics",
          topics: [
            { key: "perceptron", title: "Perceptron & Activation Functions" },
            { key: "backprop", title: "Backpropagation & Gradient Descent" },
            { key: "regularization", title: "Dropout, BatchNorm & Regularization" },
          ],
        },
        {
          id: "m2",
          title: "Convolutional Networks",
          topics: [
            { key: "conv-layers", title: "Convolutional Layers & Pooling" },
            { key: "architectures", title: "ResNet, VGG & Modern CNNs" },
            { key: "transfer-learning", title: "Transfer Learning & Fine-tuning" },
          ],
        },
        {
          id: "m3",
          title: "Sequence Models",
          topics: [
            { key: "rnns", title: "RNNs & The Vanishing Gradient Problem" },
            { key: "lstms", title: "LSTMs & Gated Recurrent Units" },
            { key: "seq2seq", title: "Sequence-to-Sequence Models" },
          ],
        },
        {
          id: "m4",
          title: "Transformer Architecture",
          topics: [
            { key: "attention", title: "Attention Mechanism" },
            { key: "transformer", title: "The Original Transformer" },
            { key: "bert-gpt", title: "BERT & GPT Family Models" },
          ],
        },
      ],
    },
    {
      title: "Advanced Deep Learning & Generative AI",
      subject: "Deep Learning",
      description: "Cutting-edge deep learning including GANs, Diffusion Models, and large language models for research and production.",
      level: "Advanced",
      totalHours: 70,
      topicCount: 12,
      tags: ["Generative AI", "Diffusion Models", "LLMs"],
      modules: [
        {
          id: "m1",
          title: "Generative Models",
          topics: [
            { key: "vaes", title: "Variational Autoencoders" },
            { key: "gans", title: "GANs & Training Stability" },
            { key: "diffusion", title: "Diffusion Models & Score Matching" },
          ],
        },
        {
          id: "m2",
          title: "Large Language Models",
          topics: [
            { key: "pretraining", title: "Pretraining & RLHF" },
            { key: "finetuning", title: "Parameter-Efficient Fine-tuning (LoRA, QLoRA)" },
            { key: "agents", title: "LLM Agents & Tool Use" },
          ],
        },
      ],
    },
    {
      title: "NLP Essentials",
      subject: "Natural Language Processing",
      description: "Build strong NLP foundations: preprocessing pipelines, classical methods, and neural approaches to text understanding.",
      level: "Beginner",
      totalHours: 35,
      topicCount: 10,
      tags: ["NLTK", "SpaCy", "Text Processing"],
      modules: [
        {
          id: "m1",
          title: "Text Preprocessing",
          topics: [
            { key: "tokenization", title: "Tokenization & Text Normalization" },
            { key: "pos", title: "POS Tagging & Named Entity Recognition" },
          ],
        },
        {
          id: "m2",
          title: "Word Representations",
          topics: [
            { key: "bow", title: "Bag-of-Words & TF-IDF" },
            { key: "word2vec", title: "Word2Vec & FastText" },
            { key: "glove", title: "GloVe & Contextualized Embeddings" },
          ],
        },
        {
          id: "m3",
          title: "NLP Applications",
          topics: [
            { key: "sentiment", title: "Sentiment Analysis" },
            { key: "classification", title: "Text Classification" },
            { key: "translation", title: "Machine Translation Basics" },
          ],
        },
      ],
    },
    {
      title: "Advanced NLP with Transformers",
      subject: "Natural Language Processing",
      description: "Leverage pre-trained transformer models for state-of-the-art NLP: question answering, summarization, and multilingual NLP.",
      level: "Advanced",
      totalHours: 55,
      topicCount: 11,
      tags: ["HuggingFace", "BERT", "Fine-tuning"],
      modules: [
        {
          id: "m1",
          title: "Transformer-based NLP",
          topics: [
            { key: "bert-fine", title: "BERT Fine-tuning for NLP Tasks" },
            { key: "qa", title: "Question Answering Systems" },
            { key: "summarization", title: "Text Summarization" },
          ],
        },
        {
          id: "m2",
          title: "Multilingual & Low-resource NLP",
          topics: [
            { key: "multilingual", title: "Multilingual Models (mBERT, XLM-R)" },
            { key: "cross-lingual", title: "Cross-lingual Transfer Learning" },
            { key: "low-resource", title: "Low-resource NLP Techniques" },
          ],
        },
      ],
    },
  ]);

  console.log("Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit(0));
