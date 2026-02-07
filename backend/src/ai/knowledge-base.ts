/**
 * NCC Knowledge Base
 * 
 * This file contains a structured knowledge base about NCC (National Cadet Corps)
 * that powers the AI chatbot. In production, this would be replaced with
 * vector embeddings stored in a database like Pinecone or Weaviate.
 */

export interface KnowledgeEntry {
    id: string;
    category: string;
    topic: string;
    content: string;
    keywords: string[];
}

export const NCC_KNOWLEDGE_BASE: KnowledgeEntry[] = [
    // General NCC Information
    {
        id: 'ncc-001',
        category: 'General NCC Information',
        topic: 'What is NCC?',
        content: `The National Cadet Corps (NCC) is the youth wing of the Indian Armed Forces. It is a voluntary organization that recruits cadets from high schools, colleges, and universities across India. The NCC was established in 1948 under the National Cadet Corps Act. The motto of NCC is "Unity and Discipline" (एकता और अनुशासन).

Key objectives of NCC:
1. Develop character, comradeship, discipline, and secular outlook
2. Create a pool of organized, trained, and motivated youth
3. Provide leadership in all walks of life
4. Serve the nation during emergencies

NCC has three wings: Army Wing (Senior & Junior Division), Navy Wing (Senior & Junior Division), and Air Wing (Senior & Junior Division).`,
        keywords: ['ncc', 'what is', 'about', 'introduction', 'national cadet corps', 'meaning'],
    },
    {
        id: 'ncc-002',
        category: 'General NCC Information',
        topic: 'NCC Motto and Song',
        content: `NCC Motto: "Unity and Discipline" (एकता और अनुशासन)

NCC Song: "Hum Sab Bhartiya Hain"
The NCC song emphasizes national unity, patriotism, and the spirit of service. It is sung at all NCC events and gatherings.

NCC Flag: The NCC flag has three colors representing the three services:
- Red: Army
- Dark Blue: Navy  
- Light Blue: Air Force

The NCC crest features a lotus with "NCC" inscribed, surrounded by a golden border.`,
        keywords: ['motto', 'song', 'flag', 'unity', 'discipline', 'hum sab bhartiya'],
    },
    {
        id: 'ncc-003',
        category: 'General NCC Information',
        topic: 'NCC Pledge',
        content: `The NCC Pledge (Pratigya):

"We the cadets of the National Cadet Corps, do solemnly pledge that we shall always uphold the unity of India. We resolve to be disciplined and responsible citizens of our nation. We shall undertake positive community service in the spirit of selflessness and concern for our fellow beings."

This pledge is taken by all NCC cadets and reflects the core values of the organization: unity, discipline, responsibility, and service.`,
        keywords: ['pledge', 'pratigya', 'promise', 'oath', 'values'],
    },

    // Ranks & Structure
    {
        id: 'ncc-010',
        category: 'Ranks & Structure',
        topic: 'NCC Cadet Ranks',
        content: `NCC Cadet Ranks (Senior Division - College):

1. Cadet (basic rank for all new cadets)
2. Lance Corporal (L/Cpl)
3. Corporal (Cpl)
4. Sergeant (Sgt)
5. Under Officer (U/O) - highest cadet rank

NCC Cadet Ranks (Junior Division - School):
1. Cadet
2. Lance Corporal
3. Corporal
4. Senior Cadet

Promotions are based on:
- Attendance and participation
- Performance in camps
- Leadership qualities
- Certificate examinations
- Overall conduct`,
        keywords: ['ranks', 'cadet', 'corporal', 'sergeant', 'under officer', 'promotion'],
    },
    {
        id: 'ncc-011',
        category: 'Ranks & Structure',
        topic: 'NCC Officer Ranks',
        content: `NCC Officer Ranks and Structure:

Associate NCC Officers (ANO):
- Lieutenant (Army Wing)
- Sub Lieutenant (Naval Wing)
- Pilot Officer (Air Wing)

Senior Officers:
- Captain / Lieutenant (SL) / Flying Officer
- Major / Lieutenant Commander / Squadron Leader
- Lieutenant Colonel / Commander / Wing Commander
- Colonel / Captain(IN) / Group Captain
- Brigadier / Commodore / Air Commodore

The organizational structure includes:
- Directorate General NCC (DGNCC)
- State NCC Directorates
- Group Headquarters
- NCC Units attached to educational institutions`,
        keywords: ['officer', 'ano', 'lieutenant', 'captain', 'structure', 'organization'],
    },
    {
        id: 'ncc-012',
        category: 'Ranks & Structure',
        topic: 'JUO - Junior Under Officer',
        content: `JUO - Junior Under Officer:

Full Form: JUO stands for Junior Under Officer (also called Under Officer in NCC).

The rank of Under Officer (U/O) or JUO is the highest cadet rank in NCC Senior Division. 

Types of Under Officers:
- JUO (Junior Under Officer) - General term for Under Officers
- SUO (Senior Under Officer) - Slightly senior
- CUO (Company Under Officer) - Commands a company

Responsibilities:
- Assist ANO in training cadets
- Command squads and platoons during parades
- Maintain discipline among cadets
- Lead by example
- Organize and conduct activities

Eligibility:
- Minimum 2 years in NCC
- Must have B Certificate
- Excellent attendance record
- Leadership qualities
- No disciplinary issues

Insignia: Single star/diamond on shoulder`,
        keywords: ['juo', 'junior under officer', 'under officer', 'suo', 'cuo', 'rank', 'highest rank', 'full form'],
    },
    {
        id: 'ncc-013',
        category: 'Weapons & Training',
        topic: 'NCC Weapons Training',
        content: `NCC Weapons Training:

Weapons used in NCC Training:

1. .22 Rifle:
   - Used for basic marksmanship training
   - Single shot bolt action
   - Range: 25 meters (practice)

2. 7.62mm SLR (Self Loading Rifle):
   - Standard infantry rifle
   - Semi-automatic
   - Magazine: 20 rounds

3. LMG - Light Machine Gun:
   Full Form: LMG stands for Light Machine Gun
   - 7.62mm caliber
   - Belt-fed automatic weapon
   - Used for area suppression
   - Weight: ~9 kg

4. INSAS Rifle:
   - Indian Small Arms System
   - 5.56mm caliber
   - Standard service rifle

Safety Rules:
- Always treat weapon as loaded
- Never point at anyone
- Keep finger off trigger
- Check weapon is unloaded when receiving

Firing Positions: Lying, Kneeling, Standing`,
        keywords: ['weapon', 'lmg', 'slr', 'rifle', 'gun', 'shooting', 'firing', 'light machine gun', 'full form'],
    },

    // Camps & Training
    {
        id: 'ncc-020',
        category: 'Camps & Training',
        topic: 'Types of NCC Camps',
        content: `Types of NCC Camps:

1. Annual Training Camp (ATC) - 10-12 days
   - Basic training for all cadets
   - Held at unit/group level

2. Combined Annual Training Camp (CATC)
   - Multi-unit camp for combined training

3. National Integration Camp (NIC) - 12 days
   - Promotes national unity
   - Cadets from all states participate

4. Republic Day Camp (RDC) - Delhi
   - Most prestigious camp
   - Selected cadets participate in R-Day parade

5. Thal Sainik Camp (TSC) - Army Wing
6. Vayu Sainik Camp (VSC) - Air Wing
7. Nau Sainik Camp (NSC) - Naval Wing

8. Rock Climbing Camp
9. Trekking Expedition
10. Adventure Camps

Eligibility: Minimum 75% attendance required for most camps.`,
        keywords: ['camp', 'training', 'atc', 'catc', 'nic', 'rdc', 'annual', 'national integration'],
    },
    {
        id: 'ncc-021',
        category: 'Camps & Training',
        topic: 'Republic Day Camp (RDC)',
        content: `Republic Day Camp (RDC):

The RDC is the most prestigious NCC camp held annually in Delhi during January. Selected cadets get the opportunity to participate in the Republic Day Parade on January 26th.

Selection Process:
1. State-level selection camps
2. Inter-Group Competition Camps (IGCC)
3. Pre-RDC camps
4. Final selection for RDC

Activities at RDC:
- PM's Rally
- Competitions in drill, cultural activities, shooting
- Flag Area exhibitions
- Visits to important monuments
- Interaction with dignitaries

Prime Minister's Banner is awarded to the best marching contingent. Cadets who perform well receive special recommendations for armed forces.`,
        keywords: ['republic day', 'rdc', 'delhi', 'parade', 'january', 'pm rally'],
    },

    // Certificates & Exams
    {
        id: 'ncc-030',
        category: 'Certificates & Exams',
        topic: 'NCC Certificate Examinations',
        content: `NCC Certificate Examinations:

A Certificate (Junior Division/Wing):
- For school students (Classes 8-10)
- Written exam + practical
- Duration: 2 years of NCC training

B Certificate (Senior Division/Wing):
- For college students (1st & 2nd year)
- Written exam + practical
- Duration: 2 years of NCC training

C Certificate (Senior Division/Wing):
- For college students (3rd year onwards)
- Highest NCC certification
- Written exam + practical + camp participation
- Minimum B Certificate + 1 year additional training

Benefits of C Certificate:
- Bonus marks in UPSC exams
- Preference in armed forces recruitment
- Relaxation in SSB (10-15 bonus marks)
- Exemption from CDS written exam for direct entry`,
        keywords: ['certificate', 'exam', 'a certificate', 'b certificate', 'c certificate', 'examination'],
    },
    {
        id: 'ncc-031',
        category: 'Certificates & Exams',
        topic: 'NCC Exam Syllabus',
        content: `NCC Certificate Exam Syllabus:

Common Subjects (All Wings):
1. NCC - General (Aims, Organization, Training)
2. National Integration
3. Personality Development & Leadership
4. Social Awareness & Community Development
5. Health & Hygiene
6. Adventure Training
7. Environment Awareness
8. Obstacle Training
9. First Aid

Specialized Subjects:
- Army Wing: Weapon Training, Map Reading, Field Craft
- Naval Wing: Naval Communication, Seamanship, Navigation
- Air Wing: Air Navigation, Aeromodelling, Principles of Flight

Passing Marks: 45% minimum in each paper
Grading: A (80%+), B (60-79%), C (45-59%)`,
        keywords: ['syllabus', 'exam', 'subjects', 'topics', 'paper', 'passing marks'],
    },

    // Drill & Commands
    {
        id: 'ncc-040',
        category: 'Drill & Commands',
        topic: 'Basic Drill Commands',
        content: `Basic NCC Drill Commands:

Standing Position Commands:
1. "Savdhan" (Attention) - Stand at attention
2. "Vishram" (Stand at Ease) - Relaxed position
3. "Aram Se" (Stand Easy) - More relaxed

Turning Commands:
4. "Dahine Mud" (Right Turn) - Turn right
5. "Bayein Mud" (Left Turn) - Turn left
6. "Piche Mud" (About Turn) - Turn 180°

Marching Commands:
7. "Tej Chal" (Quick March) - March forward
8. "Dheere Chal" (Slow March) - Slow march
9. "Daure Chal" (Double March) - Running march
10. "Tham" (Halt) - Stop

Saluting:
11. "Salami Shastra" (Present Arms)
12. "Baju Shastra" (Shoulder Arms)

All commands have two parts: Cautionary and Executive.`,
        keywords: ['drill', 'command', 'savdhan', 'vishram', 'march', 'salute', 'turn'],
    },
    {
        id: 'ncc-041',
        category: 'Drill & Commands',
        topic: 'Parade and Ceremonial Drill',
        content: `Parade and Ceremonial Drill:

Types of Parades:
1. Open Parade - General assembly
2. Quarter Guard - Guard of honor
3. Ceremonial Parade - Special occasions
4. Flag Hoisting Parade

Parade Formation:
- Squad: 8-12 cadets led by a NCO
- Platoon: 3 Squads led by JCO
- Company: 3 Platoons led by an Officer

Ceremonial Movements:
- General Salute: 21 guns (for President)
- National Salute: Played when national flag is hoisted
- Olympic Salute: For sports events

March Past:
- Quick Time: 120 paces per minute
- Slow Time: 70 paces per minute
- Double Time: 180 paces per minute

Dressing: Alignment of cadets in formation`,
        keywords: ['parade', 'ceremony', 'guard', 'formation', 'march past', 'salute'],
    },

    // Uniform & Dress Code
    {
        id: 'ncc-050',
        category: 'Uniform & Dress Code',
        topic: 'NCC Uniform Components',
        content: `NCC Uniform Components:

Army Wing:
- Khaki shirt and trousers
- Khaki beret with NCC badge
- Black leather belt
- Black shoes with socks
- Rank badges on shoulder

Naval Wing:
- White shirt and trousers (summers)
- Navy blue shirt and trousers (winters)
- White/Navy blue cap
- Black shoes

Air Wing:
- Light blue shirt and dark blue trousers
- Light blue beret
- Black shoes
- Blue belt

Common Accessories:
- Name plate
- NCC badge
- Whistle (for NCOs)
- Rank slides
- Shoulder titles

Uniform should always be clean, pressed, and properly fitted.`,
        keywords: ['uniform', 'dress', 'khaki', 'beret', 'badge', 'shoes'],
    },
    {
        id: 'ncc-051',
        category: 'Uniform & Dress Code',
        topic: 'Uniform Rules and Care',
        content: `Uniform Rules and Care:

Wearing Rules:
1. Uniform must be worn only during NCC activities
2. No civilian clothes to be worn with uniform
3. Hair must be neatly trimmed (boys) or tied (girls)
4. No jewelry except plain studs for girls
5. Nails should be trimmed

Maintenance:
- Wash uniform separately
- Iron with proper creases
- Polish shoes regularly
- Replace worn-out items promptly
- Store in a dry place

Prohibited:
- Wearing uniform in public places unnecessarily
- Modifying uniform without permission
- Wearing incomplete uniform
- Using uniform for non-NCC purposes

Inspection: Cadets are regularly inspected for proper uniform maintenance.`,
        keywords: ['rules', 'care', 'maintenance', 'inspection', 'grooming', 'dress code'],
    },

    // Awards & Achievements
    {
        id: 'ncc-060',
        category: 'Awards & Achievements',
        topic: 'NCC Awards and Medals',
        content: `NCC Awards and Medals:

National Level Awards:
1. Raksha Mantri's Medal - For most outstanding cadet
2. DG's Commendation Card - For exceptional performance
3. Best Cadet Award - Category-wise for SD/SW/JD/JW
4. PM's Banner - Best marching contingent at RDC

State Level Awards:
1. Governor's Medal
2. Director's Commendation
3. Best Cadet (State)
4. Best ANO Award

Other Recognitions:
- NCC Emblem for Best Performance
- Sports Medals and Trophies
- Adventure Activity Certifications
- Inter-Group Competition Awards

Career Benefits:
- Bonus marks in government exams
- Direct commission in Armed Forces (with C certificate)
- Priority in paramilitary forces`,
        keywords: ['awards', 'medals', 'raksha mantri', 'trophy', 'recognition', 'best cadet'],
    },

    // History & Heritage
    {
        id: 'ncc-070',
        category: 'History & Heritage',
        topic: 'History of NCC',
        content: `History of NCC:

Origins:
- University Officer Training Corps (UOTC) established in 1917
- Indian Territorial Force created in 1920
- Plans for youth organization post-independence

Formation:
- NCC Act passed on April 16, 1948
- Official establishment on July 15, 1948
- H.N. Kunzru Committee recommendations

Key Milestones:
- 1948: NCC established with 20,000 cadets
- 1950: Air Wing added
- 1952: Naval Wing added (as Sea Cadet Corps)
- 1963: Made compulsory after Indo-China war
- 1968: Reverted to voluntary basis
- 2001: NCC admitted girls cadets
- Present: Over 13 lakh cadets

NCC Day: Celebrated on 4th Sunday of November
NCC has played vital role in national emergencies and disaster relief.`,
        keywords: ['history', 'origin', 'establishment', '1948', 'kunzru', 'formation'],
    },

    // Rules & Regulations
    {
        id: 'ncc-080',
        category: 'Rules & Regulations',
        topic: 'NCC Attendance Requirements',
        content: `NCC Attendance Requirements:

Minimum Attendance:
- 75% attendance mandatory for camps and examinations
- Regular parade attendance is compulsory
- Medical absence requires documentation

Parade Schedule:
- Usually 2-4 hours per week
- Morning or evening sessions
- Typically Saturday/Sunday sessions

Consequences of Low Attendance:
- Ineligibility for camps
- Cannot appear for certificate exams
- May be removed from NCC rolls
- No promotion consideration

Leave Application:
- Submit written application to ANO
- Medical certificate for illness
- Prior permission for planned absence
- Emergency leave provisions available

Attendance is tracked through official registers signed by cadets.`,
        keywords: ['attendance', 'requirement', 'parade', 'leave', 'minimum', 'percentage'],
    },
    {
        id: 'ncc-081',
        category: 'Rules & Regulations',
        topic: 'Code of Conduct',
        content: `NCC Code of Conduct:

General Conduct:
1. Maintain discipline at all times
2. Respect seniors and officers
3. Be punctual for all activities
4. Follow instructions promptly
5. Work as a team member

During Training:
- No mobile phones during parade
- No eating during training
- Maintain proper uniform
- Carry required equipment
- Stay alert and attentive

Prohibited Activities:
- Ragging of junior cadets
- Substance abuse (drugs/alcohol)
- Disrespecting national symbols
- Damaging NCC property
- Engaging in anti-national activities

Disciplinary Actions:
- Warning
- Extra duty
- Demotion in rank
- Suspension from activities
- Removal from NCC

Positive behavior is rewarded with commendations and promotions.`,
        keywords: ['conduct', 'discipline', 'rules', 'behavior', 'code', 'prohibited'],
    },
];

/**
 * Common aliases for NCC terms
 */
const TERM_ALIASES: Record<string, string[]> = {
    'juo': ['junior under officer', 'under officer', 'rank', 'cadet rank'],
    'suo': ['senior under officer', 'under officer', 'rank'],
    'cuo': ['company under officer', 'under officer', 'rank'],
    'lmg': ['light machine gun', 'weapon', 'gun'],
    'slr': ['self loading rifle', 'weapon', 'rifle'],
    'rdc': ['republic day camp', 'camp', 'delhi', 'parade'],
    'catc': ['combined annual training camp', 'camp', 'training'],
    'atc': ['annual training camp', 'camp', 'training'],
    'nic': ['national integration camp', 'camp'],
    'tsc': ['thal sainik camp', 'camp', 'army'],
    'vsc': ['vayu sainik camp', 'camp', 'air'],
    'nsc': ['nau sainik camp', 'camp', 'naval'],
    'ano': ['associate ncc officer', 'officer'],
    'ncc': ['national cadet corps'],
    'full form': ['meaning', 'what is', 'stands for', 'abbreviation'],
    'eligibility': ['requirement', 'criteria', 'qualification'],
    'benefits': ['advantages', 'rewards', 'perks'],
};

/**
 * Simple keyword-based search function
 * In production, this would be replaced with vector similarity search
 */
export function searchKnowledge(query: string): KnowledgeEntry[] {
    const queryLower = query.toLowerCase();
    let queryWords = queryLower.split(/\\s+/);

    // Expand query with aliases
    const expandedWords: string[] = [...queryWords];
    queryWords.forEach(word => {
        if (TERM_ALIASES[word]) {
            expandedWords.push(...TERM_ALIASES[word]);
        }
    });

    // Score each entry based on keyword matches
    const scored = NCC_KNOWLEDGE_BASE.map(entry => {
        let score = 0;

        // Check topic match
        if (entry.topic.toLowerCase().includes(queryLower)) score += 10;

        // Check content match
        if (entry.content.toLowerCase().includes(queryLower)) score += 5;

        // Check keyword matches (including expanded terms)
        expandedWords.forEach(word => {
            if (word.length < 2) return; // Skip very short words

            entry.keywords.forEach(keyword => {
                if (keyword.includes(word) || word.includes(keyword)) {
                    score += 3;
                }
            });

            if (entry.topic.toLowerCase().includes(word)) score += 2;
            if (entry.content.toLowerCase().includes(word)) score += 1;
        });

        return { entry, score };
    });

    // Return top matches with score > 0
    return scored
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(item => item.entry);
}

