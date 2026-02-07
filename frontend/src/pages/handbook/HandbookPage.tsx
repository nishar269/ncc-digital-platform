import { useState } from 'react';
import { Book, ChevronRight, Search, Star, Award, Users, Target, Shirt, Shield, Calendar, FileText, Crosshair } from 'lucide-react';

interface HandbookSection {
    id: string;
    title: string;
    icon: React.ReactNode;
    content: HandbookContent[];
}

interface HandbookContent {
    title: string;
    text: string;
}

const handbookData: HandbookSection[] = [
    {
        id: 'about-ncc',
        title: 'About NCC',
        icon: <Shield className="w-5 h-5" />,
        content: [
            {
                title: 'What is NCC?',
                text: `The National Cadet Corps (NCC) is the youth wing of the Indian Armed Forces. It is a voluntary organization that recruits cadets from high schools, colleges, and universities across India.

**Establishment:** April 16, 1948
**Motto:** Unity and Discipline (एकता और अनुशासन)
**Headquarters:** New Delhi

**Key Objectives:**
• Develop character, comradeship, discipline, and secular outlook
• Create a pool of organized, trained, and motivated youth
• Provide leadership in all walks of life
• Serve the nation during emergencies

NCC has three wings: Army Wing, Navy Wing, and Air Wing.`
            },
            {
                title: 'NCC Song & Pledge',
                text: `**NCC Song:** "Hum Sab Bhartiya Hain"
The song emphasizes national unity, patriotism, and the spirit of service.

**NCC Pledge (Pratigya):**
"We the cadets of the National Cadet Corps, do solemnly pledge that we shall always uphold the unity of India. We resolve to be disciplined and responsible citizens of our nation. We shall undertake positive community service in the spirit of selflessness and concern for our fellow beings."

**NCC Flag Colors:**
• Red - Army
• Dark Blue - Navy
• Light Blue - Air Force`
            },
            {
                title: 'NCC History',
                text: `**Origins:**
• University Officer Training Corps (UOTC) established in 1917
• Indian Territorial Force created in 1920

**Formation:**
• NCC Act passed on April 16, 1948
• Official establishment on July 15, 1948
• H.N. Kunzru Committee recommendations

**Key Milestones:**
• 1948: NCC established with 20,000 cadets
• 1950: Air Wing added
• 1952: Naval Wing added
• 1963: Made compulsory after Indo-China war
• 1968: Reverted to voluntary basis
• 2001: NCC admitted girls cadets
• Present: Over 13 lakh cadets

**NCC Day:** Celebrated on 4th Sunday of November`
            }
        ]
    },
    {
        id: 'ranks',
        title: 'Ranks & Structure',
        icon: <Award className="w-5 h-5" />,
        content: [
            {
                title: 'Cadet Ranks (Senior Division)',
                text: `**College Level Ranks:**
1. **Cadet** - Basic rank for all new cadets
2. **Lance Corporal (L/Cpl)** - First promotion
3. **Corporal (Cpl)** - Intermediate rank
4. **Sergeant (Sgt)** - Senior cadet
5. **Under Officer (U/O)** - Highest cadet rank

**Under Officer Types:**
• JUO (Junior Under Officer)
• SUO (Senior Under Officer)
• CUO (Company Under Officer)

**Promotions are based on:**
• Attendance and participation
• Performance in camps
• Leadership qualities
• Certificate examinations
• Overall conduct`
            },
            {
                title: 'Cadet Ranks (Junior Division)',
                text: `**School Level Ranks:**
1. **Cadet** - Entry level
2. **Lance Corporal** - First promotion
3. **Corporal** - Mid-level
4. **Senior Cadet** - Highest JD rank

**Eligibility:**
• JD: Classes 8-10 (Age 12-18.5 years)
• SD: Class 11 onwards (Age 18.5+ years)`
            },
            {
                title: 'NCC Officer Ranks',
                text: `**Associate NCC Officers (ANO):**
• Lieutenant (Army Wing)
• Sub Lieutenant (Naval Wing)
• Pilot Officer (Air Wing)

**Senior Officers (Army/Navy/Air):**
• Captain / Lieutenant / Flying Officer
• Major / Lt Commander / Squadron Leader
• Lt Colonel / Commander / Wing Commander
• Colonel / Captain(IN) / Group Captain
• Brigadier / Commodore / Air Commodore

**Organizational Structure:**
• Directorate General NCC (DGNCC)
• State NCC Directorates
• Group Headquarters
• NCC Units at institutions`
            }
        ]
    },
    {
        id: 'drill',
        title: 'Drill Commands',
        icon: <Users className="w-5 h-5" />,
        content: [
            {
                title: 'Basic Commands',
                text: `**Standing Position Commands:**
• "Savdhan" (Attention) - Stand at attention
• "Vishram" (Stand at Ease) - Relaxed position
• "Aram Se" (Stand Easy) - More relaxed

**Turning Commands:**
• "Dahine Mud" (Right Turn) - Turn 90° right
• "Bayein Mud" (Left Turn) - Turn 90° left
• "Piche Mud" (About Turn) - Turn 180°

**Marching Commands:**
• "Tej Chal" (Quick March) - 120 paces/minute
• "Dheere Chal" (Slow March) - 70 paces/minute
• "Daure Chal" (Double March) - Running march
• "Tham" (Halt) - Stop marching

All commands have two parts: Cautionary and Executive.`
            },
            {
                title: 'Saluting & Arms Drill',
                text: `**Saluting Commands:**
• "Salami Shastra" (Present Arms)
• "Baju Shastra" (Shoulder Arms)
• "Order Arms" - Rifle at ground position

**Open Order:**
• "Khuli Line Chal" - Open order march
• "Nikat Line Chal" - Close order march

**Dressing:**
• "Dahine Saj" - Right dress
• "Bayein Saj" - Left dress
• "Samne Dekh" - Eyes front`
            },
            {
                title: 'Parade Formations',
                text: `**Types of Parades:**
• Open Parade - General assembly
• Quarter Guard - Guard of honor
• Ceremonial Parade - Special occasions
• Flag Hoisting Parade

**Parade Formation:**
• Squad: 8-12 cadets led by NCO
• Platoon: 3 Squads led by JCO
• Company: 3 Platoons led by Officer

**March Past Speed:**
• Quick Time: 120 paces/minute
• Slow Time: 70 paces/minute
• Double Time: 180 paces/minute`
            }
        ]
    },
    {
        id: 'camps',
        title: 'Camps & Training',
        icon: <Calendar className="w-5 h-5" />,
        content: [
            {
                title: 'Types of NCC Camps',
                text: `**Annual Training Camps:**
• ATC (Annual Training Camp) - 10-12 days
• CATC (Combined Annual Training Camp)

**National Level Camps:**
• NIC (National Integration Camp) - 12 days
• RDC (Republic Day Camp) - Delhi
• TSC (Thal Sainik Camp) - Army Wing
• VSC (Vayu Sainik Camp) - Air Wing
• NSC (Nau Sainik Camp) - Naval Wing

**Adventure Camps:**
• Rock Climbing Camp
• Trekking Expedition
• Mountaineering Camp
• Para Basic Course

**Eligibility:** Minimum 75% attendance required for most camps.`
            },
            {
                title: 'Republic Day Camp (RDC)',
                text: `**The Most Prestigious NCC Camp**
Held annually in Delhi during January.

**Selection Process:**
1. State-level selection camps
2. Inter-Group Competition Camps (IGCC)
3. Pre-RDC camps
4. Final selection for RDC

**Activities at RDC:**
• PM's Rally
• Drill & cultural competitions
• Flag Area exhibitions
• Visits to monuments
• Interaction with dignitaries

**Prime Minister's Banner** is awarded to the best marching contingent.`
            }
        ]
    },
    {
        id: 'certificates',
        title: 'Certificates & Exams',
        icon: <FileText className="w-5 h-5" />,
        content: [
            {
                title: 'Certificate Levels',
                text: `**A Certificate (Junior Division):**
• For: School students (Classes 8-10)
• Duration: 2 years of NCC training
• Exam: Written + Practical

**B Certificate (Senior Division):**
• For: College students (1st & 2nd year)
• Duration: 2 years of NCC training
• Exam: Written + Practical

**C Certificate (Senior Division):**
• For: College students (3rd year onwards)
• Prerequisite: B Certificate + 1 year additional
• Exam: Written + Practical + Camp participation
• Highest NCC certification`
            },
            {
                title: 'Benefits of C Certificate',
                text: `**Career Advantages:**
• Bonus marks in UPSC exams
• Preference in Armed Forces recruitment
• 10-15 bonus marks in SSB
• Exemption from CDS written exam (direct entry)
• Priority in paramilitary forces
• Preference in government jobs

**Exam Passing Marks:** 45% minimum in each paper

**Grading:**
• A Grade: 80%+
• B Grade: 60-79%
• C Grade: 45-59%`
            },
            {
                title: 'Exam Syllabus',
                text: `**Common Subjects (All Wings):**
• NCC General - Aims, Organization, Training
• National Integration
• Personality Development & Leadership
• Social Awareness & Community Development
• Health & Hygiene
• Adventure Training
• Environment Awareness
• Obstacle Training
• First Aid

**Specialized Subjects:**
• Army Wing: Weapon Training, Map Reading, Field Craft
• Naval Wing: Naval Communication, Seamanship, Navigation
• Air Wing: Air Navigation, Aeromodelling, Principles of Flight`
            }
        ]
    },
    {
        id: 'weapons',
        title: 'Weapons Training',
        icon: <Crosshair className="w-5 h-5" />,
        content: [
            {
                title: 'Weapons Used in NCC',
                text: `**.22 Rifle:**
• Used for basic marksmanship training
• Single shot bolt action
• Practice range: 25 meters

**7.62mm SLR (Self Loading Rifle):**
• Standard infantry rifle
• Semi-automatic
• Magazine: 20 rounds

**LMG (Light Machine Gun):**
• 7.62mm caliber
• Belt-fed automatic weapon
• Used for area suppression
• Weight: ~9 kg

**INSAS Rifle:**
• Indian Small Arms System
• 5.56mm caliber
• Standard service rifle`
            },
            {
                title: 'Safety Rules',
                text: `**Weapon Safety Rules:**
1. Always treat every weapon as loaded
2. Never point at anyone
3. Keep finger off trigger until ready to fire
4. Check weapon is unloaded when receiving
5. Never leave weapon unattended
6. Follow instructor's commands strictly

**Firing Positions:**
• Lying (Prone) - Most stable
• Kneeling - Medium stability
• Standing - Least stable

Always wear ear and eye protection during firing practice.`
            }
        ]
    },
    {
        id: 'uniform',
        title: 'Uniform & Dress',
        icon: <Shirt className="w-5 h-5" />,
        content: [
            {
                title: 'Uniform Components',
                text: `**Army Wing:**
• Khaki shirt and trousers
• Khaki beret with NCC badge
• Black leather belt
• Black shoes with socks
• Rank badges on shoulder

**Naval Wing:**
• White shirt and trousers (summers)
• Navy blue shirt and trousers (winters)
• White/Navy blue cap
• Black shoes

**Air Wing:**
• Light blue shirt
• Dark blue trousers
• Light blue beret
• Black shoes
• Blue belt

**Common Accessories:**
• Name plate
• NCC badge
• Whistle (for NCOs)
• Rank slides
• Shoulder titles`
            },
            {
                title: 'Uniform Rules',
                text: `**Wearing Rules:**
1. Uniform only during NCC activities
2. No civilian clothes with uniform
3. Hair neatly trimmed (boys) or tied (girls)
4. No jewelry except plain studs for girls
5. Nails should be trimmed

**Maintenance:**
• Wash uniform separately
• Iron with proper creases
• Polish shoes regularly
• Replace worn-out items promptly

**Prohibited:**
• Wearing in public unnecessarily
• Modifying without permission
• Wearing incomplete uniform
• Using for non-NCC purposes`
            }
        ]
    },
    {
        id: 'rules',
        title: 'Rules & Conduct',
        icon: <Target className="w-5 h-5" />,
        content: [
            {
                title: 'Attendance Requirements',
                text: `**Minimum Attendance:**
• 75% mandatory for camps and exams
• Regular parade attendance compulsory
• Medical absence requires documentation

**Parade Schedule:**
• 2-4 hours per week
• Morning or evening sessions
• Typically Saturday/Sunday

**Consequences of Low Attendance:**
• Ineligibility for camps
• Cannot appear for certificate exams
• May be removed from NCC rolls
• No promotion consideration`
            },
            {
                title: 'Code of Conduct',
                text: `**General Conduct:**
• Maintain discipline at all times
• Respect seniors and officers
• Be punctual for all activities
• Follow instructions promptly
• Work as a team member

**During Training:**
• No mobile phones during parade
• No eating during training
• Maintain proper uniform
• Carry required equipment
• Stay alert and attentive

**Prohibited Activities:**
• Ragging of junior cadets
• Substance abuse
• Disrespecting national symbols
• Damaging NCC property
• Anti-national activities

**Disciplinary Actions:**
• Warning
• Extra duty
• Demotion in rank
• Suspension
• Removal from NCC`
            }
        ]
    }
];

export function HandbookPage() {
    const [selectedSection, setSelectedSection] = useState<string>(handbookData[0].id);
    const [searchQuery, setSearchQuery] = useState('');

    const currentSection = handbookData.find(s => s.id === selectedSection);

    const filteredSections = searchQuery
        ? handbookData.filter(section =>
            section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            section.content.some(c =>
                c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.text.toLowerCase().includes(searchQuery.toLowerCase())
            )
        )
        : handbookData;

    const parseMarkdown = (text: string) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                        <Book className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">
                            NCC Handbook
                        </h1>
                        <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                            Complete reference guide for NCC cadets
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-xs w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--color-muted-foreground))]" />
                    <input
                        type="text"
                        placeholder="Search handbook..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input pl-9 text-sm"
                    />
                </div>
            </div>

            <div className="grid lg:grid-cols-4 gap-6">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                    <div className="card-ncc sticky top-4">
                        <h3 className="text-sm font-semibold text-[hsl(var(--color-foreground))] mb-3 flex items-center gap-2">
                            <Star className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                            Topics
                        </h3>
                        <nav className="space-y-1">
                            {filteredSections.map((section) => (
                                <button
                                    key={section.id}
                                    onClick={() => setSelectedSection(section.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${selectedSection === section.id
                                        ? 'bg-[hsl(var(--color-primary))] text-white shadow-md'
                                        : 'text-[hsl(var(--color-muted-foreground))] hover:bg-[hsl(var(--color-muted))] hover:text-[hsl(var(--color-foreground))]'
                                        }`}
                                >
                                    <span className={selectedSection === section.id ? 'text-white' : 'text-[hsl(var(--color-primary))]'}>
                                        {section.icon}
                                    </span>
                                    <span className="font-medium text-sm">{section.title}</span>
                                    {selectedSection === section.id && (
                                        <ChevronRight className="w-4 h-4 ml-auto" />
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3 space-y-4">
                    {currentSection && (
                        <>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-lg bg-[hsl(var(--color-primary)/0.1)] flex items-center justify-center">
                                    <span className="text-[hsl(var(--color-primary))]">
                                        {currentSection.icon}
                                    </span>
                                </div>
                                <h2 className="text-xl font-bold text-[hsl(var(--color-foreground))]">
                                    {currentSection.title}
                                </h2>
                            </div>

                            {currentSection.content.map((item, index) => (
                                <div key={index} className="card-ncc">
                                    <h3 className="text-lg font-semibold text-[hsl(var(--color-foreground))] mb-3 pb-2 border-b border-[hsl(var(--color-border))]">
                                        {item.title}
                                    </h3>
                                    <div
                                        className="text-[hsl(var(--color-muted-foreground))] leading-relaxed prose-sm"
                                        dangerouslySetInnerHTML={{ __html: parseMarkdown(item.text) }}
                                    />
                                </div>
                            ))}
                        </>
                    )}

                    {filteredSections.length === 0 && (
                        <div className="card-ncc text-center py-12">
                            <Book className="w-12 h-12 mx-auto text-[hsl(var(--color-muted-foreground))] mb-4" />
                            <p className="text-[hsl(var(--color-muted-foreground))]">
                                No results found for "{searchQuery}"
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HandbookPage;
