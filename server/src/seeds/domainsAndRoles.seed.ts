import { Domain } from '../models/Domain';
import { JobRole } from '../models/JobRole';

export const DOMAINS_DATA = [
  { slug: 'software-development', name: 'Software Development', description: 'Core software engineering, object-oriented design, and system programming.', icon: 'Code2', order: 1 },
  { slug: 'full-stack-development', name: 'Full-Stack Development', description: 'End-to-end web application engineering across frontend, backend, and databases.', icon: 'Layers', order: 2 },
  { slug: 'frontend-development', name: 'Frontend Development', description: 'Modern UI engineering, responsive design systems, and state management.', icon: 'Layout', order: 3 },
  { slug: 'backend-development', name: 'Backend Development', description: 'Scalable APIs, microservices, distributed systems, and server runtimes.', icon: 'Server', order: 4 },
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence', description: 'Machine learning, deep learning, NLP, computer vision, and generative AI.', icon: 'Brain', order: 5 },
  { slug: 'data-and-analytics', name: 'Data and Analytics', description: 'Data pipelines, statistical modeling, BI dashboards, and SQL analytics.', icon: 'BarChart3', order: 6 },
  { slug: 'cybersecurity', name: 'Cybersecurity', description: 'Network defense, SOC operations, AppSec, and ethical penetration testing.', icon: 'ShieldCheck', order: 7 },
  { slug: 'cloud-and-devops', name: 'Cloud Computing and DevOps', description: 'Cloud infrastructure, CI/CD automation, containers, and site reliability.', icon: 'Cloud', order: 8 },
  { slug: 'software-testing', name: 'Software Testing', description: 'Manual QA, test automation, API validation, and performance engineering.', icon: 'CheckCircle2', order: 9 },
  { slug: 'database-and-systems', name: 'Database and Systems', description: 'Database administration, Linux internals, and enterprise networking.', icon: 'Database', order: 10 },
  { slug: 'mobile-development', name: 'Mobile Development', description: 'Native Android/iOS and cross-platform Flutter & React Native apps.', icon: 'Smartphone', order: 11 },
  { slug: 'emerging-it-roles', name: 'Emerging IT Roles', description: 'Blockchain, IoT, robotics, AR/VR, embedded systems, and RPA.', icon: 'Cpu', order: 12 },
];

const ROLE_DEFINITIONS: Record<string, { title: string; langs: string[]; skills: string[]; companies: string[]; fresherLPA: [number, number] }[]> = {
  'software-development': [
    { title: 'Java Developer', langs: ['Java', 'SQL'], skills: ['Java', 'OOP', 'Spring Boot', 'Data Structures', 'SQL'], companies: ['tcs', 'infosys', 'wipro', 'amazon', 'oracle'], fresherLPA: [4, 9] },
    { title: 'Python Developer', langs: ['Python', 'SQL'], skills: ['Python', 'Django', 'FastAPI', 'REST APIs', 'Git'], companies: ['tcs', 'infosys', 'accenture', 'zoho'], fresherLPA: [4, 8.5] },
    { title: 'C++ Developer', langs: ['C++', 'C'], skills: ['C++', 'STL', 'Data Structures', 'Algorithms', 'OS'], companies: ['qualcomm', 'nvidia', 'adobe', 'amazon'], fresherLPA: [6, 16] },
    { title: 'C Developer', langs: ['C'], skills: ['C', 'Pointers', 'Memory Management', 'Linux', 'Operating Systems'], companies: ['qualcomm', 'hcltech', 'tcs', 'cisco'], fresherLPA: [4.5, 11] },
    { title: 'Software Engineer', langs: ['Java', 'Python', 'C++'], skills: ['Data Structures', 'Algorithms', 'OOP', 'DBMS', 'Git'], companies: ['microsoft', 'google', 'amazon', 'tcs', 'infosys'], fresherLPA: [5, 18] },
    { title: 'Application Developer', langs: ['Java', 'JavaScript'], skills: ['Java', 'REST APIs', 'SQL', 'Web Technologies', 'Agile'], companies: ['accenture', 'ibm', 'cognizant', 'deloitte'], fresherLPA: [4, 8] },
    { title: 'Software Development Engineer', langs: ['C++', 'Java', 'Python'], skills: ['DSA', 'System Design', 'OOP', 'Concurrency', 'SQL'], companies: ['amazon', 'flipkart', 'atlassian', 'razorpay'], fresherLPA: [10, 24] },
    { title: 'Associate Software Engineer', langs: ['Java', 'Python', 'JavaScript'], skills: ['Programming Fundamentals', 'SQL', 'OOP', 'Git', 'Testing'], companies: ['accenture', 'capgemini', 'tech-mahindra', 'dxc'], fresherLPA: [3.6, 6.5] },
  ],
  'full-stack-development': [
    { title: 'MERN Stack Developer', langs: ['JavaScript', 'TypeScript'], skills: ['MongoDB', 'Express', 'React', 'Node.js', 'REST APIs'], companies: ['razorpay', 'swiggy', 'zomato', 'freshworks'], fresherLPA: [4.5, 10] },
    { title: 'Java Full Stack Developer', langs: ['Java', 'JavaScript', 'SQL'], skills: ['Java', 'Spring Boot', 'React', 'SQL', 'Microservices'], companies: ['tcs', 'cognizant', 'ltimindtree', 'capgemini'], fresherLPA: [4.5, 9.5] },
    { title: 'MEAN Stack Developer', langs: ['TypeScript', 'JavaScript'], skills: ['MongoDB', 'Express', 'Angular', 'Node.js', 'RxJS'], companies: ['infosys', 'wipro', 'mphasis', 'hexaware'], fresherLPA: [4, 8.5] },
    { title: 'Full Stack Engineer', langs: ['TypeScript', 'Python', 'Java'], skills: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'CI/CD'], companies: ['atlassian', 'phonepe', 'paytm', 'zoho'], fresherLPA: [6, 15] },
    { title: 'Backend Developer', langs: ['Node.js', 'Java', 'Python'], skills: ['REST APIs', 'SQL', 'NoSQL', 'Caching', 'Authentication'], companies: ['flipkart', 'swiggy', 'razorpay', 'phonepe'], fresherLPA: [5.5, 14] },
    { title: 'Frontend Developer', langs: ['JavaScript', 'TypeScript'], skills: ['HTML', 'CSS', 'React', 'TypeScript', 'Accessibility'], companies: ['freshworks', 'zomato', 'flipkart', 'adobe'], fresherLPA: [4.5, 11] },
    { title: 'API Developer', langs: ['Node.js', 'Java', 'Python'], skills: ['REST APIs', 'GraphQL', 'OpenAPI', 'JWT', 'SQL'], companies: ['ibm', 'persistent', 'salesforce', 'postman'], fresherLPA: [5, 11] },
  ],
  'frontend-development': [
    { title: 'React Developer', langs: ['JavaScript', 'TypeScript'], skills: ['React', 'TypeScript', 'Redux', 'Tailwind CSS', 'REST APIs'], companies: ['freshworks', 'razorpay', 'swiggy', 'zoho'], fresherLPA: [4.5, 11] },
    { title: 'Angular Developer', langs: ['TypeScript', 'JavaScript'], skills: ['Angular', 'TypeScript', 'RxJS', 'HTML', 'CSS'], companies: ['infosys', 'tcs', 'accenture', 'cognizant'], fresherLPA: [4, 8.5] },
    { title: 'Vue.js Developer', langs: ['JavaScript', 'TypeScript'], skills: ['Vue.js', 'Pinia', 'JavaScript', 'CSS', 'REST APIs'], companies: ['zoho', 'freshworks', 'persistent'], fresherLPA: [4.5, 9] },
    { title: 'UI Developer', langs: ['JavaScript', 'HTML', 'CSS'], skills: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'Figma'], companies: ['wipro', 'hcltech', 'deloitte', 'accenture'], fresherLPA: [3.8, 7.5] },
    { title: 'Web Developer', langs: ['JavaScript', 'HTML', 'CSS'], skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'], companies: ['tcs', 'capgemini', 'zoho', 'tech-mahindra'], fresherLPA: [3.5, 7] },
  ],
  'backend-development': [
    { title: 'Node.js Developer', langs: ['JavaScript', 'TypeScript'], skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'JWT'], companies: ['paytm', 'swiggy', 'zomato', 'freshworks'], fresherLPA: [4.5, 11] },
    { title: 'Spring Boot Developer', langs: ['Java', 'SQL'], skills: ['Java', 'Spring Boot', 'Hibernate', 'SQL', 'Microservices'], companies: ['tcs', 'infosys', 'oracle', 'walmart'], fresherLPA: [4.5, 12] },
    { title: 'Python Backend Developer', langs: ['Python', 'SQL'], skills: ['Python', 'Django', 'FastAPI', 'PostgreSQL', 'Docker'], companies: ['razorpay', 'ibm', 'persistent', 'zoho'], fresherLPA: [5, 12] },
    { title: '.NET Developer', langs: ['C#', 'SQL'], skills: ['C#', 'ASP.NET Core', 'SQL Server', 'Entity Framework', 'Azure'], companies: ['accenture', 'deloitte', 'cognizant', 'microsoft'], fresherLPA: [4, 9] },
    { title: 'Microservices Developer', langs: ['Java', 'Go', 'Node.js'], skills: ['Spring Boot', 'Docker', 'Kubernetes', 'Kafka', 'REST APIs'], companies: ['amazon', 'walmart', 'phonepe', 'sap'], fresherLPA: [6, 15] },
  ],
  'artificial-intelligence': [
    { title: 'AI Engineer', langs: ['Python'], skills: ['Python', 'Machine Learning', 'PyTorch', 'LLMs', 'APIs'], companies: ['microsoft', 'google', 'nvidia', 'adobe'], fresherLPA: [7, 18] },
    { title: 'Machine Learning Engineer', langs: ['Python', 'SQL'], skills: ['Python', 'Scikit-learn', 'PyTorch', 'Statistics', 'MLOps'], companies: ['amazon', 'flipkart', 'walmart', 'qualcomm'], fresherLPA: [7, 17] },
    { title: 'Generative AI Developer', langs: ['Python', 'TypeScript'], skills: ['Python', 'Prompt Engineering', 'RAG', 'Vector DBs', 'LLM APIs'], companies: ['tcs', 'infosys', 'accenture', 'freshworks'], fresherLPA: [6, 15] },
    { title: 'LLM Application Developer', langs: ['Python', 'TypeScript'], skills: ['LangChain', 'OpenAI/Gemini APIs', 'FastAPI', 'Embeddings', 'Evaluation'], companies: ['zoho', 'razorpay', 'persistent', 'ibm'], fresherLPA: [6, 14] },
    { title: 'NLP Engineer', langs: ['Python'], skills: ['Python', 'Transformers', 'spaCy', 'Deep Learning', 'Text Mining'], companies: ['amazon', 'google', 'adobe', 'zoho'], fresherLPA: [7, 16] },
    { title: 'Computer Vision Engineer', langs: ['Python', 'C++'], skills: ['OpenCV', 'PyTorch', 'CNN', 'Image Processing', 'CUDA'], companies: ['nvidia', 'qualcomm', 'amazon', 'tcs'], fresherLPA: [7, 16] },
  ],
  'data-and-analytics': [
    { title: 'Data Analyst', langs: ['SQL', 'Python'], skills: ['SQL', 'Excel', 'Power BI', 'Python', 'Statistics'], companies: ['deloitte', 'accenture', 'swiggy', 'zomato'], fresherLPA: [4, 8.5] },
    { title: 'Data Scientist', langs: ['Python', 'SQL', 'R'], skills: ['Python', 'Statistics', 'Machine Learning', 'SQL', 'Visualization'], companies: ['amazon', 'flipkart', 'walmart', 'ibm'], fresherLPA: [6.5, 16] },
    { title: 'Data Engineer', langs: ['Python', 'SQL', 'Scala'], skills: ['SQL', 'Spark', 'Airflow', 'AWS/GCP', 'ETL'], companies: ['infosys', 'tcs', 'amazon', 'phonepe'], fresherLPA: [5.5, 14] },
    { title: 'Business Intelligence Analyst', langs: ['SQL'], skills: ['Power BI', 'Tableau', 'SQL', 'Data Modeling', 'DAX'], companies: ['deloitte', 'capgemini', 'cognizant', 'sap'], fresherLPA: [4, 8.5] },
    { title: 'Power BI Developer', langs: ['SQL', 'DAX'], skills: ['Power BI', 'DAX', 'Power Query', 'SQL', 'Data Warehousing'], companies: ['tcs', 'infosys', 'wipro', 'accenture'], fresherLPA: [3.8, 7.5] },
    { title: 'SQL Developer', langs: ['SQL', 'PL/SQL'], skills: ['SQL', 'Query Optimization', 'Indexing', 'Stored Procedures', 'DBMS'], companies: ['oracle', 'tcs', 'cognizant', 'mphasis'], fresherLPA: [3.8, 7.5] },
  ],
  'cybersecurity': [
    { title: 'Security Analyst', langs: ['Python', 'Bash'], skills: ['Network Security', 'SIEM', 'OWASP', 'Incident Response', 'Linux'], companies: ['ibm', 'deloitte', 'wipro', 'hcltech'], fresherLPA: [4.5, 9] },
    { title: 'SOC Analyst', langs: ['Python', 'PowerShell'], skills: ['SIEM', 'Log Analysis', 'Threat Hunting', 'TCP/IP', 'Firewalls'], companies: ['tcs', 'infosys', 'ibm', 'cognizant'], fresherLPA: [4, 8] },
    { title: 'Penetration Tester', langs: ['Python', 'Bash'], skills: ['Web Security', 'OWASP Top 10', 'Burp Suite', 'Nmap', 'Linux'], companies: ['deloitte', 'cisco', 'accenture', 'paytm'], fresherLPA: [5, 11] },
    { title: 'Application Security Engineer', langs: ['Python', 'Java', 'JavaScript'], skills: ['OWASP', 'SAST/DAST', 'Authentication', 'Secure Coding', 'Threat Modeling'], companies: ['amazon', 'flipkart', 'razorpay', 'cisco'], fresherLPA: [7, 16] },
    { title: 'Security Engineer', langs: ['Python', 'Go'], skills: ['IAM', 'Cloud Security', 'Cryptography', 'Network Security', 'Linux'], companies: ['google', 'microsoft', 'cisco', 'phonepe'], fresherLPA: [7, 16] },
    { title: 'Vulnerability Analyst', langs: ['Python'], skills: ['Vulnerability Scanning', 'CVE Analysis', 'Nessus', 'Risk Assessment'], companies: ['hcltech', 'wipro', 'dxc', 'deloitte'], fresherLPA: [4, 8.5] },
  ],
  'cloud-and-devops': [
    { title: 'Cloud Engineer', langs: ['Python', 'Bash'], skills: ['AWS', 'Linux', 'Networking', 'Terraform', 'IAM'], companies: ['tcs', 'infosys', 'accenture', 'ibm'], fresherLPA: [4.5, 10] },
    { title: 'AWS Engineer', langs: ['Python', 'Bash'], skills: ['EC2', 'S3', 'Lambda', 'VPC', 'CloudFormation'], companies: ['amazon', 'accenture', 'cognizant', 'capgemini'], fresherLPA: [5, 11] },
    { title: 'Azure Engineer', langs: ['PowerShell', 'Python'], skills: ['Azure VMs', 'AKS', 'Azure DevOps', 'ARM Templates', 'Networking'], companies: ['microsoft', 'infosys', 'wipro', 'ltimindtree'], fresherLPA: [4.5, 10.5] },
    { title: 'Google Cloud Engineer', langs: ['Python', 'Bash'], skills: ['GCP', 'GKE', 'BigQuery', 'IAM', 'Terraform'], companies: ['google', 'tcs', 'deloitte', 'persistent'], fresherLPA: [5, 12] },
    { title: 'DevOps Engineer', langs: ['Bash', 'Python'], skills: ['Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'Linux'], companies: ['amazon', 'flipkart', 'freshworks', 'ibm'], fresherLPA: [5.5, 13] },
    { title: 'Site Reliability Engineer', langs: ['Python', 'Go'], skills: ['Linux', 'Kubernetes', 'Observability', 'Incident Management', 'CI/CD'], companies: ['google', 'atlassian', 'razorpay', 'phonepe'], fresherLPA: [8, 18] },
    { title: 'Kubernetes Engineer', langs: ['Bash', 'Go'], skills: ['Kubernetes', 'Docker', 'Helm', 'Networking', 'Prometheus'], companies: ['ibm', 'cisco', 'oracle', 'walmart'], fresherLPA: [6.5, 15] },
  ],
  'software-testing': [
    { title: 'Manual Tester', langs: ['SQL'], skills: ['Test Cases', 'Bug Reporting', 'SDLC', 'STLC', 'Regression Testing'], companies: ['tcs', 'wipro', 'cognizant', 'tech-mahindra'], fresherLPA: [3.2, 5.5] },
    { title: 'Automation Tester', langs: ['Java', 'Python'], skills: ['Selenium', 'TestNG', 'Java', 'REST Assured', 'CI/CD'], companies: ['infosys', 'accenture', 'capgemini', 'hexaware'], fresherLPA: [4, 8] },
    { title: 'QA Engineer', langs: ['Java', 'JavaScript'], skills: ['Test Automation', 'API Testing', 'SQL', 'Agile', 'Playwright'], companies: ['zoho', 'freshworks', 'flipkart', 'adobe'], fresherLPA: [4.5, 10] },
    { title: 'Selenium Automation Engineer', langs: ['Java', 'Python'], skills: ['Selenium WebDriver', 'Java', 'Maven', 'Page Object Model', 'Jenkins'], companies: ['tcs', 'cognizant', 'mphasis', 'hcltech'], fresherLPA: [4, 8] },
    { title: 'API Tester', langs: ['JavaScript', 'Java'], skills: ['Postman', 'REST Assured', 'HTTP', 'JSON Schema', 'Automation'], companies: ['paytm', 'razorpay', 'persistent', 'wipro'], fresherLPA: [4.2, 8.5] },
    { title: 'Performance Tester', langs: ['Java', 'Python'], skills: ['JMeter', 'LoadRunner', 'Profiling', 'APM', 'Networking'], companies: ['infosys', 'tcs', 'deloitte', 'ibm'], fresherLPA: [4.5, 9] },
  ],
  'database-and-systems': [
    { title: 'Database Administrator', langs: ['SQL', 'Bash'], skills: ['Oracle/MySQL', 'Backup & Recovery', 'Indexing', 'Replication', 'Linux'], companies: ['oracle', 'tcs', 'ibm', 'hcltech'], fresherLPA: [4, 8.5] },
    { title: 'Database Developer', langs: ['SQL', 'PL/SQL'], skills: ['SQL', 'Schema Design', 'Query Tuning', 'Triggers', 'DBMS'], companies: ['oracle', 'sap', 'infosys', 'cognizant'], fresherLPA: [4, 9] },
    { title: 'Systems Engineer', langs: ['C', 'Bash', 'Python'], skills: ['Linux', 'Operating Systems', 'Networking', 'Troubleshooting', 'Shell Scripting'], companies: ['infosys', 'tcs', 'cisco', 'dxc'], fresherLPA: [3.6, 7.5] },
    { title: 'Network Engineer', langs: ['Python', 'Bash'], skills: ['TCP/IP', 'Routing & Switching', 'CCNA', 'Firewalls', 'DNS/DHCP'], companies: ['cisco', 'hcltech', 'tech-mahindra', 'wipro'], fresherLPA: [3.8, 8] },
    { title: 'Linux Administrator', langs: ['Bash', 'Python'], skills: ['Linux', 'Shell Scripting', 'Systemd', 'Permissions', 'Networking'], companies: ['ibm', 'tcs', 'hcltech', 'dxc'], fresherLPA: [3.8, 7.5] },
  ],
  'mobile-development': [
    { title: 'Android Developer', langs: ['Kotlin', 'Java'], skills: ['Kotlin', 'Jetpack Compose', 'Android SDK', 'REST APIs', 'Room DB'], companies: ['phonepe', 'swiggy', 'zomato', 'flipkart'], fresherLPA: [5, 13] },
    { title: 'iOS Developer', langs: ['Swift'], skills: ['Swift', 'SwiftUI', 'UIKit', 'CoreData', 'REST APIs'], companies: ['swiggy', 'zomato', 'adobe', 'zoho'], fresherLPA: [5.5, 14] },
    { title: 'Flutter Developer', langs: ['Dart'], skills: ['Flutter', 'Dart', 'State Management', 'Firebase', 'REST APIs'], companies: ['paytm', 'freshworks', 'tcs', 'persistent'], fresherLPA: [4, 9.5] },
    { title: 'React Native Developer', langs: ['JavaScript', 'TypeScript'], skills: ['React Native', 'TypeScript', 'Redux', 'Mobile UI', 'APIs'], companies: ['flipkart', 'razorpay', 'infosys', 'accenture'], fresherLPA: [4.5, 10] },
  ],
  'emerging-it-roles': [
    { title: 'Blockchain Developer', langs: ['Solidity', 'JavaScript'], skills: ['Solidity', 'Ethereum', 'Smart Contracts', 'Web3.js', 'Cryptography'], companies: ['infosys', 'tcs', 'ibm', 'polygon'], fresherLPA: [5, 12] },
    { title: 'IoT Developer', langs: ['C', 'Python'], skills: ['Embedded C', 'MQTT', 'Sensors', 'Raspberry Pi', 'Cloud IoT'], companies: ['tcs', 'hcltech', 'qualcomm', 'bosch'], fresherLPA: [4, 9] },
    { title: 'Robotics Software Engineer', langs: ['C++', 'Python'], skills: ['ROS2', 'C++', 'Python', 'Control Systems', 'Computer Vision'], companies: ['nvidia', 'qualcomm', 'tcs'], fresherLPA: [5.5, 13] },
    { title: 'AR/VR Developer', langs: ['C#', 'C++'], skills: ['Unity', 'Unreal Engine', 'C#', '3D Math', 'Spatial UI'], companies: ['adobe', 'accenture', 'infosys'], fresherLPA: [4.5, 10] },
    { title: 'Embedded Software Engineer', langs: ['C', 'C++'], skills: ['Embedded C', 'RTOS', 'Microcontrollers', 'SPI/I2C', 'Debugging'], companies: ['qualcomm', 'nvidia', 'hcltech', 'tcs'], fresherLPA: [4.5, 11] },
    { title: 'RPA Developer', langs: ['Python', 'C#'], skills: ['UiPath', 'Automation Anywhere', 'Workflow Design', 'APIs', 'SQL'], companies: ['accenture', 'deloitte', 'capgemini', 'cognizant'], fresherLPA: [3.8, 7.5] },
  ],
};

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function seedDomainsAndRoles() {
  for (const d of DOMAINS_DATA) {
    await Domain.findOneAndUpdate({ slug: d.slug }, d, { upsert: true, new: true });
  }

  let roleCount = 0;
  for (const [domainSlug, roles] of Object.entries(ROLE_DEFINITIONS)) {
    for (const r of roles) {
      const slug = toSlug(r.title);
      await JobRole.findOneAndUpdate(
        { slug },
        {
          domainSlug,
          slug,
          title: r.title,
          description: `${r.title} professionals in India design, build, test, and maintain systems using ${r.skills.slice(0, 3).join(', ')} across service and product engineering teams.`,
          requiredSkills: r.skills,
          preferredSkills: ['Git', 'Agile/Scrum', 'System Design Basics', 'Unit Testing'],
          educationalRequirements: ['B.Tech / B.E. (CS/IT/ECE)', 'MCA', 'M.Tech', 'B.Sc Computer Science'],
          programmingLanguages: r.langs,
          interviewTopics: [...r.skills, 'Problem Solving', 'Project Architecture'],
          aptitudeRequirements: 'Quantitative Aptitude, Logical Reasoning & Verbal Ability for campus screening rounds.',
          codingRequirements: `Hands-on coding & problem solving in ${r.langs[0] || 'a primary language'}.`,
          frequentlyAssessedConcepts: r.skills,
          recruitmentStages: ['Online Aptitude & Coding Test', 'Technical Interview 1', 'Technical / Managerial Interview', 'HR Interview'],
          certifications: [`Verified ${r.skills[0]} Fundamentals`, 'Cloud / Git Foundations'],
          relatedCompanySlugs: r.companies,
          salaryEstimates: [
            {
              experienceLevel: 'Fresher (0-1 yr)',
              location: 'Bengaluru',
              minLPA: r.fresherLPA[0],
              maxLPA: r.fresherLPA[1],
              medianLPA: Number(((r.fresherLPA[0] + r.fresherLPA[1]) / 2).toFixed(1)),
              sourceNote: 'Estimated from public Indian IT salary benchmarks (2025-2026)',
            },
            {
              experienceLevel: 'Mid-Level (1-3 yrs)',
              location: 'Bengaluru',
              minLPA: Number((r.fresherLPA[0] * 1.6).toFixed(1)),
              maxLPA: Number((r.fresherLPA[1] * 1.8).toFixed(1)),
              medianLPA: Number((((r.fresherLPA[0] + r.fresherLPA[1]) / 2) * 1.7).toFixed(1)),
              sourceNote: 'Estimated from public Indian IT salary benchmarks (2025-2026)',
            },
          ],
          roadmap: [
            { level: 'Beginner', topics: [r.langs[0] || 'Programming Basics', 'Git & CLI', r.skills[0]], estimatedWeeks: 4 },
            { level: 'Intermediate', topics: [r.skills[1] || 'Core Frameworks', 'SQL & DBMS', 'Mini Project'], estimatedWeeks: 4 },
            { level: 'Advanced', topics: ['Capstone Project', 'System Design', 'Mock Interviews'], estimatedWeeks: 4 },
          ],
          isActive: true,
        },
        { upsert: true, new: true }
      );
      roleCount += 1;
    }
  }
  return { domains: DOMAINS_DATA.length, roles: roleCount };
}
