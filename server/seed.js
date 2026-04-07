const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Event = require('./models/Event');
const Job = require('./models/Job');
const Announcement = require('./models/Announcement');

const departments = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business Administration', 'Data Science', 'Civil Engineering'];
const companies = ['Google', 'Microsoft', 'Amazon', 'Deloitte', 'Infosys', 'TCS', 'Wipro', 'Meta', 'Apple'];
const titles = ['Software Engineer', 'Product Manager', 'Data Scientist', 'DevOps Engineer', 'Full Stack Developer', 'Business Analyst', 'ML Engineer'];
const locations = ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'San Francisco', 'London'];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Event.deleteMany(), Job.deleteMany(), Announcement.deleteMany()]);
  console.log('🗑️  Cleared existing data');

  // Create admin
  const admin = await User.create({
    fullName: 'Admin User',
    email: 'admin@alumniconnect.com',
    password: 'admin123',
    role: 'admin',
    department: 'Computer Science',
    graduationYear: 2018,
    currentCompany: 'AlumniConnect',
    jobTitle: 'Platform Administrator',
    location: 'Bangalore',
    bio: 'Managing the AlumniConnect platform.',
    isPublic: true,
  });
  console.log('👤 Admin created: admin@alumniconnect.com / admin123');

  // Create 10 alumni
  const alumniData = Array.from({ length: 10 }, (_, i) => ({
    fullName: ['Rahul Sharma', 'Priya Patel', 'Arjun Mehta', 'Sneha Reddy', 'Karan Singh', 'Ananya Iyer', 'Vikram Nair', 'Divya Gupta', 'Rohan Verma', 'Meera Joshi'][i],
    email: `alumni${i + 1}@alumniconnect.com`,
    password: 'alumni123',
    role: 'alumni',
    department: departments[i % departments.length],
    graduationYear: 2018 + (i % 5),
    currentCompany: companies[i % companies.length],
    jobTitle: titles[i % titles.length],
    location: locations[i % locations.length],
    bio: `Experienced ${titles[i % titles.length]} at ${companies[i % companies.length]}. Passionate about technology and innovation.`,
    isPublic: true,
  }));
  const alumni = await Promise.all(alumniData.map(a => User.create(a)));
  console.log('👥 10 alumni created');

  // Create 3 events
  const events = await Event.insertMany([
    {
      title: 'Annual Alumni Meetup 2024',
      description: 'Join us for our biggest annual reunion! Network with fellow alumni, share experiences, and celebrate our achievements together.',
      eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      location: 'Campus Auditorium, Bangalore',
      createdBy: admin._id,
      approved: true,
      attendees: [alumni[0]._id, alumni[1]._id, alumni[2]._id],
    },
    {
      title: 'Tech Talk: AI & Future of Work',
      description: 'A panel discussion featuring alumni working in AI/ML. Learn about career paths, industry trends, and opportunities in the AI space.',
      eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      location: 'Online (Zoom)',
      createdBy: alumni[0]._id,
      approved: true,
      attendees: [alumni[3]._id, alumni[4]._id],
    },
    {
      title: 'Startup Pitch Night',
      description: 'Alumni entrepreneurs pitch their startups to peers and potential investors. Great networking opportunity for aspiring entrepreneurs.',
      eventDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      location: 'Innovation Hub, Mumbai',
      createdBy: alumni[1]._id,
      approved: false,
    },
  ]);
  console.log('📅 3 events created');

  // Create 5 jobs
  await Job.insertMany([
    {
      title: 'Senior Software Engineer',
      company: 'Google',
      location: 'Bangalore',
      type: 'Full-time',
      description: 'Looking for a senior SWE to join our Cloud team. 4+ years experience with distributed systems required.',
      applyLink: 'https://careers.google.com',
      postedBy: alumni[0]._id,
      approved: true,
    },
    {
      title: 'Data Science Intern',
      company: 'Microsoft',
      location: 'Hyderabad',
      type: 'Internship',
      description: 'Summer internship for final year students. Work on real ML problems with our data science team.',
      applyLink: 'https://careers.microsoft.com',
      postedBy: alumni[2]._id,
      approved: true,
    },
    {
      title: 'Product Manager',
      company: 'Amazon',
      location: 'Remote',
      type: 'Full-time',
      description: 'Own the product roadmap for our fintech vertical. MBA preferred, 3+ years PM experience required.',
      applyLink: 'https://amazon.jobs',
      postedBy: alumni[4]._id,
      approved: true,
    },
    {
      title: 'DevOps Engineer',
      company: 'Infosys',
      location: 'Pune',
      type: 'Full-time',
      description: 'Join our infrastructure team to build and maintain CI/CD pipelines. Kubernetes experience a plus.',
      applyLink: 'https://infosys.com/careers',
      postedBy: alumni[6]._id,
      approved: true,
    },
    {
      title: 'Business Analyst',
      company: 'Deloitte',
      location: 'Mumbai',
      type: 'Full-time',
      description: 'Work with top-tier clients on digital transformation projects. Strong Excel and SQL skills required.',
      applyLink: 'https://deloitte.com/careers',
      postedBy: alumni[8]._id,
      approved: false,
    },
  ]);
  console.log('💼 5 jobs created');

  // Create 2 announcements
  await Announcement.insertMany([
    {
      title: 'Welcome to AlumniConnect!',
      content: 'We are thrilled to launch the new AlumniConnect platform. Stay connected with your fellow alumni, discover career opportunities, and never miss an event. Update your profile to get started!',
      createdBy: admin._id,
    },
    {
      title: 'Alumni Scholarship Fund – Applications Open',
      content: 'The AlumniConnect Scholarship Fund is now accepting applications for the 2024-25 academic year. Current students can apply via the scholarship portal. Alumni who wish to contribute can reach out to the admin team.',
      createdBy: admin._id,
    },
  ]);
  console.log('📢 2 announcements created');

  console.log('\n✅ Seed complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin:  admin@alumniconnect.com / admin123');
  console.log('Alumni: alumni1@alumniconnect.com / alumni123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
