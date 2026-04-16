import { Linkedin, Github } from 'lucide-react';

const team = [
  {
    name: 'Sohail Hasan Sayem',
    role: 'UI/UX, Domain Knowledge',
    dept: 'Design & Agriculture',
    bio: 'Responsible for the user interface design and domain knowledge that shapes AgroGuard AI into a farmer-friendly platform.',
    initials: 'SH',
    color: 'bg-green-600',
    linkedin: '#',
    github: '#',
  },
  {
    name: 'Mehrab Mahmud',
    role: 'Front-End Developer',
    dept: 'Frontend Engineering',
    bio: 'Builds and maintains the responsive, accessible front-end of AgroGuard AI, ensuring a seamless experience across all devices.',
    initials: 'MM',
    color: 'bg-blue-600',
    linkedin: '#',
    github: '#',
  },
  {
    name: 'Mridul Rahman',
    role: 'Backend, AI Integration',
    dept: 'Backend & AI Engineering',
    bio: 'Develops the backend infrastructure and integrates AI capabilities that power AgroGuard\'s crop disease detection and chat features.',
    initials: 'MR',
    color: 'bg-amber-600',
    linkedin: 'https://www.linkedin.com/in/rupaque-islam-mridul-278965318',
    github: 'https://github.com/mridulRahman01',
  },
];

export default function TeamSection() {
  return (
    <section className="py-20 bg-green-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-14">
          <p className="section-label mb-3">আমাদের দল</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            যারা AgroGuard AI তৈরি করেছেন
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            কৃষি বিশেষজ্ঞ, AI ইঞ্জিনিয়ার এবং প্রযুক্তিবিদদের একটি নিবেদিত দল।
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {team?.map((member, i) => (
            <div key={i} className="card p-6 group hover:-translate-y-1 transition-transform duration-200">
              <div className="flex items-start gap-4 mb-4">
                <div className={`w-14 h-14 rounded-2xl ${member?.color} flex items-center justify-center text-white text-lg font-bold shrink-0`}>
                  {member?.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-bold text-gray-900 truncate">{member?.name}</h4>
                  <p className="text-sm font-semibold text-green-600">{member?.role}</p>
                  <p className="text-xs text-gray-400">{member?.dept}</p>
                </div>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">{member?.bio}</p>
              <div className="flex items-center gap-2 pt-3 border-t border-green-50">
                <a
                  href={member?.linkedin}
                  className="w-7 h-7 bg-blue-50 hover:bg-blue-100 rounded-lg flex items-center justify-center transition-colors"
                  title="LinkedIn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin size={13} className="text-blue-600" />
                </a>
                <a
                  href={member?.github}
                  className="w-7 h-7 bg-gray-50 hover:bg-gray-100 rounded-lg flex items-center justify-center transition-colors"
                  title="GitHub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={13} className="text-gray-600" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}