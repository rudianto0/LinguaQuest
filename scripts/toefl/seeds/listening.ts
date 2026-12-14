import { group, line, q, short, type GroupSeed, type ShortSeed } from "./helpers";

/** Part A: 30 short dialogues. */
export const shortDialogues: ShortSeed[] = [
  short(
    "Have you had a chance to look over the physics notes I lent you?",
    "I meant to, but my history paper took way longer than I expected.",
    q(
      "What does the woman mean?",
      [
        "She has already returned the physics notes.",
        "She has not read the physics notes yet.",
        "She finished her history paper ahead of schedule.",
        "She prefers physics to history.",
      ],
      "B",
      "'I meant to, but...' indicates an intention that was not carried out.",
    ),
  ),
  short(
    "Could you help me move some furniture on Saturday?",
    "I wish I could, but I'm working a double shift this weekend.",
    q(
      "What will the man probably do on Saturday?",
      [
        "Help the woman move furniture.",
        "Work at his job.",
        "Attend a double lecture.",
        "Stay at home and rest.",
      ],
      "B",
      "He says he is working a double shift, which means he cannot help.",
    ),
  ),
  short(
    "How was the chemistry test?",
    "Easier than I expected, actually.",
    q(
      "What does the man imply about the test?",
      [
        "It was harder than he expected.",
        "He did better than he had anticipated.",
        "He missed the test entirely.",
        "It was moved to another day.",
      ],
      "B",
      "Finding the test easier than expected suggests he performed better than anticipated.",
    ),
  ),
  short(
    "Did you register for the advanced chemistry course?",
    "I'm still on the waiting list.",
    q(
      "What is the woman's situation?",
      [
        "She has dropped the course.",
        "She is not officially enrolled yet.",
        "She is teaching the course.",
        "She has already completed it.",
      ],
      "B",
      "Being on the waiting list means she is not officially enrolled yet.",
    ),
  ),
  short(
    "Should we take the bus to the museum?",
    "The subway is much faster at this hour.",
    q(
      "What does the man suggest?",
      [
        "Taking the subway instead of the bus.",
        "Waiting until the museum closes.",
        "Walking to the museum.",
        "Taking the bus because it is faster.",
      ],
      "A",
      "He points out that the subway is faster at this hour.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "I thought the lecture was incredibly boring.",
    "You must have missed the last twenty minutes.",
    q(
      "What can be inferred about the lecture?",
      [
        "It ended twenty minutes early.",
        "It became more interesting near the end.",
        "It was canceled after twenty minutes.",
        "The woman did not attend it.",
      ],
      "B",
      "If the man missed the last twenty minutes, he missed the part that made it interesting.",
    ),
  ),
  short(
    "Is Professor Lee available to discuss my paper?",
    "She's holding office hours until four.",
    q(
      "What does the woman suggest?",
      [
        "The student should call the professor at home.",
        "The professor can be seen before four.",
        "The professor has left for the day.",
        "The student should submit the paper by four.",
      ],
      "B",
      "Holding office hours until four means the professor is available until that time.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "I can't find my student ID anywhere.",
    "Did you check the copy machine? You were using it this morning.",
    q(
      "What does the woman suggest?",
      [
        "The man should get a new ID.",
        "The man may have left his ID near the copy machine.",
        "The copy machine is out of order.",
        "The man should report the loss to security.",
      ],
      "B",
      "She directs him to the last place he used it.",
    ),
  ),
  short(
    "Are you going to the jazz concert on Friday?",
    "I couldn't get tickets. They sold out in an hour.",
    q(
      "What does the woman mean?",
      [
        "She is not attending the concert.",
        "She bought two tickets.",
        "She will perform at the concert.",
        "She wants the man to buy her a ticket.",
      ],
      "A",
      "She could not get tickets, so she will not attend.",
    ),
  ),
  short(
    "This apartment is perfect for us.",
    "It is, but it's a twenty-minute walk to campus.",
    q(
      "What is the woman's concern?",
      [
        "The apartment is too small.",
        "The apartment is far from campus.",
        "The rent is too high.",
        "The neighbors are noisy.",
      ],
      "B",
      "She mentions the twenty-minute walk to campus.",
    ),
  ),
  short(
    "Have you finished the group project?",
    "I'm still waiting for Maya's section.",
    q(
      "What does the man mean?",
      [
        "He has completed the project.",
        "He cannot finish until he receives Maya's work.",
        "Maya has dropped the class.",
        "He forgot to send his part.",
      ],
      "B",
      "He is waiting for Maya's section before he can finish.",
    ),
  ),
  short(
    "I heard you got an A on the midterm.",
    "I wouldn't celebrate yet—the final paper hasn't been graded.",
    q(
      "What does the woman mean?",
      [
        "Her final grade is not yet determined.",
        "She definitely received an A.",
        "The midterm was not graded.",
        "She failed the final paper.",
      ],
      "A",
      "The final paper is still ungraded, so the course grade is not final.",
    ),
  ),
  short(
    "Let's meet at the library at five.",
    "I have a lab session until five-thirty.",
    q(
      "What time will the woman probably arrive?",
      [
        "At five o'clock.",
        "At five-thirty or shortly after.",
        "At four-thirty.",
        "She will not come.",
      ],
      "B",
      "Her lab ends at five-thirty, so she will arrive after that.",
    ),
  ),
  short(
    "Do you want to order pizza for dinner?",
    "I already ate, but go ahead if you're hungry.",
    q(
      "What does the man mean?",
      [
        "He wants to order pizza too.",
        "He is not hungry.",
        "He has already ordered pizza.",
        "He does not like pizza.",
      ],
      "B",
      "He says he already ate, so he is not hungry.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "The printer in the computer lab is broken again.",
    "I'll call maintenance right after class.",
    q(
      "What will the woman probably do?",
      [
        "Fix the printer herself.",
        "Report the problem to maintenance.",
        "Buy a new printer.",
        "Use a different computer lab.",
      ],
      "B",
      "She says she will call maintenance.",
    ),
  ),
  short(
    "How did you like the new museum exhibit?",
    "I could have stayed there all day.",
    q(
      "What does the man mean?",
      [
        "He was bored by the exhibit.",
        "He enjoyed the exhibit very much.",
        "He stayed all day and was tired.",
        "He did not have time to visit.",
      ],
      "B",
      "'I could have stayed there all day' expresses strong enjoyment.",
    ),
  ),
  short(
    "Did you apply for the scholarship?",
    "I'm still working on the essay. It's due Friday.",
    q(
      "What can be inferred about the woman?",
      [
        "She has already submitted the application.",
        "She has not completed the application yet.",
        "She decided not to apply.",
        "She won the scholarship.",
      ],
      "B",
      "She is still working on the required essay.",
    ),
  ),
  short(
    "You look exhausted.",
    "I was up all night finishing the lab report.",
    q(
      "Why is the man tired?",
      [
        "He slept too much.",
        "He stayed up late working.",
        "He exercised all night.",
        "He traveled overnight.",
      ],
      "B",
      "'Up all night finishing the lab report' means he did not sleep much.",
    ),
    { a: "female", b: "male" },
  ),
  short(
    "Can I borrow your car this afternoon?",
    "I'd rather you didn't—I need it to get to my doctor's appointment.",
    q(
      "What does the woman mean?",
      [
        "She will lend him the car.",
        "She needs the car herself.",
        "The car is broken down.",
        "She wants him to drive her.",
      ],
      "B",
      "She politely refuses because she needs the car for an appointment.",
    ),
  ),
  short(
    "Is the bookstore open on Sunday?",
    "It is, but it closes at noon.",
    q(
      "What does the man mean?",
      [
        "The bookstore is closed on Sunday.",
        "The bookstore is open only in the morning.",
        "The bookstore is open all day.",
        "The bookstore opens at noon.",
      ],
      "B",
      "Closing at noon means it is open only in the morning.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "Should I take notes during the lecture?",
    "You'll want them for the midterm.",
    q(
      "What does the woman imply?",
      [
        "The notes will be useful later.",
        "The lecture is not important.",
        "The midterm has been canceled.",
        "She will take notes for him.",
      ],
      "A",
      "She says he will want the notes for the midterm, so they will be useful.",
    ),
  ),
  short(
    "The experiment failed again.",
    "Maybe the temperature was too high.",
    q(
      "What does the man suggest?",
      [
        "The experiment should be abandoned.",
        "The temperature may have caused the failure.",
        "The equipment is too old.",
        "The results were actually correct.",
      ],
      "B",
      "He offers a possible cause: the temperature.",
    ),
    { a: "female", b: "male" },
  ),
  short(
    "Did you hear about the schedule change for next semester?",
    "Nothing has been confirmed yet.",
    q(
      "What does the woman mean?",
      [
        "The schedule is final.",
        "The change is only a rumor for now.",
        "There will be no classes.",
        "She has not seen the schedule.",
      ],
      "B",
      "Nothing confirmed means the information is not official yet.",
    ),
  ),
  short(
    "I'm thinking of dropping the statistics class.",
    "Why not talk to the advisor first?",
    q(
      "What does the man suggest?",
      [
        "Dropping the class immediately.",
        "Seeking advice before deciding.",
        "Taking a different statistics class.",
        "Studying harder for the exam.",
      ],
      "B",
      "He recommends consulting the advisor before deciding.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "This coffee is completely cold.",
    "I'll ask them to make a new one.",
    q(
      "What will the woman do?",
      [
        "Drink the cold coffee.",
        "Request a replacement drink.",
        "Order a different beverage.",
        "Leave the cafe.",
      ],
      "B",
      "She will ask for a new coffee.",
    ),
  ),
  short(
    "Did you see the email from the dean about the orientation?",
    "I haven't checked my inbox today.",
    q(
      "What does the man mean?",
      [
        "He has not read the email.",
        "He deleted the email.",
        "He already attended orientation.",
        "He does not have an email account.",
      ],
      "A",
      "He has not checked his inbox, so he has not read the email.",
    ),
    { a: "female", b: "male" },
  ),
  short(
    "Do you have time to review my draft this afternoon?",
    "I have a meeting in ten minutes, but I could look at it tonight.",
    q(
      "What does the woman mean?",
      [
        "She can review the draft this afternoon.",
        "She cannot review it now but can later.",
        "She refuses to review it at all.",
        "She wants the man to review her draft.",
      ],
      "B",
      "She is busy now but offers to look at it tonight.",
    ),
  ),
  short(
    "The dorm is too noisy for me to study.",
    "Have you considered the graduate housing? It's much quieter.",
    q(
      "What does the man suggest?",
      [
        "Moving to a quieter housing option.",
        "Studying in the dorm lounge.",
        "Complaining to the dorm manager.",
        "Wearing earplugs while studying.",
      ],
      "A",
      "He suggests graduate housing, which is quieter.",
    ),
    { a: "male", b: "female" },
  ),
  short(
    "Is it okay if I submit the form tomorrow?",
    "The deadline is noon today, I'm afraid.",
    q(
      "What does the woman mean?",
      [
        "He can submit the form tomorrow.",
        "He must submit the form before noon today.",
        "The deadline has been extended.",
        "The form is no longer required.",
      ],
      "B",
      "The deadline is noon today, so tomorrow is too late.",
    ),
  ),
  short(
    "I thought the movie started at seven.",
    "It started at six-thirty. We're already twenty minutes late.",
    q(
      "What does the woman mean?",
      [
        "They will arrive on time.",
        "They are late for the movie.",
        "The movie was canceled.",
        "The movie starts at seven.",
      ],
      "B",
      "They are twenty minutes late because the movie started at six-thirty.",
    ),
  ),
];

/** Part B: 2 longer conversations, 4 questions each. */
export const longConversations: GroupSeed[] = [
  group(
    [
      line("A", "female", "Excuse me, Professor Alvarez. Do you have a moment to talk about the internship requirement?"),
      line("B", "male", "Of course. Come in. You're in the marketing program, right?"),
      line("A", "female", "Yes. I'm planning to intern at a startup this summer, but I'm not sure it will count for academic credit."),
      line("B", "male", "The internship has to involve at least one hundred and twenty hours of supervised work and a final reflection paper."),
      line("A", "female", "The startup has offered me a paid position, but the supervisor is not a faculty member."),
      line("B", "male", "That's fine, as long as the supervisor submits an evaluation form. Many of our students work with industry mentors."),
      line("A", "female", "Great. Should I submit the proposal before I start?"),
      line("B", "male", "Yes. Send it to the internship office by the end of this month so we can approve it in advance."),
    ],
    [
      q(
        "What is the main topic of the conversation?",
        [
          "Requirements for an internship for academic credit",
          "How to apply for a graduate program",
          "The professor's research project",
          "A paid position at the university",
        ],
        "A",
        "The student asks about the internship requirement and whether her position will count for credit.",
      ),
      q(
        "What does the professor say about the internship supervisor?",
        [
          "The supervisor must be a faculty member.",
          "An industry supervisor is acceptable.",
          "The supervisor must be paid by the university.",
          "The supervisor cannot evaluate the student.",
        ],
        "B",
        "He says an industry mentor is acceptable as long as an evaluation form is submitted.",
      ),
      q(
        "What is required in addition to the internship hours?",
        [
          "A final reflection paper",
          "A written exam",
          "A presentation to the department",
          "A second internship",
        ],
        "A",
        "The professor mentions 120 supervised hours and a final reflection paper.",
      ),
      q(
        "What will the student probably do next?",
        [
          "Submit the proposal to the internship office",
          "Change her major",
          "Find a faculty supervisor",
          "Start the internship immediately",
        ],
        "A",
        "The professor tells her to send the proposal by the end of the month.",
      ),
    ],
  ),
  group(
    [
      line("A", "male", "Hi, I'm looking for sources on the history of public transportation for a research paper."),
      line("B", "female", "You've come to the right place. Are you focusing on a particular city or a broader period?"),
      line("A", "male", "Mostly the late nineteenth century, when electric streetcars became common."),
      line("B", "female", "We have a digital archive of city planning documents from that era. It includes maps and company records."),
      line("A", "male", "That sounds perfect. Can I access it from home, or do I need to come to the library?"),
      line("B", "female", "The archive is available remotely, but some of the maps are high resolution and may load slowly. You can also book a workstation here."),
      line("A", "male", "I think I'll try it from home first. How do I cite the company records?"),
      line("B", "female", "There's a citation guide on the archive's homepage. Follow the format for primary sources."),
    ],
    [
      q(
        "What is the man researching?",
        [
          "The history of public transportation",
          "The architecture of the library",
          "Modern city planning",
          "The invention of the automobile",
        ],
        "A",
        "He says he is looking for sources on the history of public transportation.",
      ),
      q(
        "What does the woman say about the digital archive?",
        [
          "It is only available in the library.",
          "It can be accessed remotely.",
          "It contains only photographs.",
          "It is not yet open to students.",
        ],
        "B",
        "She says the archive is available remotely.",
      ),
      q(
        "Why might the man use a library workstation?",
        [
          "Some maps are slow to load remotely.",
          "He cannot access the internet at home.",
          "The archive requires a password.",
          "He needs help writing his paper.",
        ],
        "A",
        "High-resolution maps may load slowly, so workstations are an alternative.",
      ),
      q(
        "What does the woman tell him about citations?",
        [
          "He should use the guide for primary sources.",
          "He does not need to cite the maps.",
          "He must ask a librarian for a citation.",
          "The archive does not provide citation help.",
        ],
        "A",
        "She points him to a citation guide for primary sources.",
      ),
    ],
  ),
];

/** Part C: 3 talks/mini-lectures, 4 questions each. */
export const talks: GroupSeed[] = [
  group(
    [
      line("A", "female", "Today we'll look at the urban heat island effect, a phenomenon in which cities are consistently warmer than the surrounding countryside."),
      line("A", "female", "The main cause is the materials we build with. Asphalt and concrete absorb solar radiation during the day and release it slowly after sunset."),
      line("A", "female", "In rural areas, vegetation and soil moisture cool the air through a process called evapotranspiration. A city has far less of both."),
      line("A", "female", "The consequences are not evenly distributed. Low-income neighborhoods often have fewer trees and more pavement, so they experience the highest temperatures."),
      line("A", "female", "Some cities are now installing reflective roofs and planting shade trees along streets. These measures can lower surface temperatures by several degrees."),
      line("A", "female", "But the most effective solution is often the least glamorous: preserving existing green space and making sure new development does not eliminate it."),
    ],
    [
      q(
        "What is the main topic of the talk?",
        [
          "Why cities are hotter than rural areas",
          "How to build stronger concrete",
          "The history of urban planning",
          "The effects of air conditioning",
        ],
        "A",
        "The lecturer explains the urban heat island effect and its causes.",
      ),
      q(
        "According to the lecturer, what cools rural areas?",
        [
          "Evapotranspiration from vegetation and soil",
          "Reflective rooftops",
          "Lower wind speeds",
          "Less direct sunlight",
        ],
        "A",
        "She says vegetation and soil moisture cool the air through evapotranspiration.",
      ),
      q(
        "Why do low-income neighborhoods experience higher temperatures?",
        [
          "They have fewer trees and more pavement.",
          "They are located farther from the coast.",
          "They use more air conditioning.",
          "They receive more rainfall.",
        ],
        "A",
        "The lecturer says these neighborhoods often have fewer trees and more pavement.",
      ),
      q(
        "What does the lecturer imply is the most effective solution?",
        [
          "Preserving existing green space",
          "Installing more air conditioners",
          "Building taller buildings",
          "Painting roofs white only",
        ],
        "A",
        "She calls preserving green space the most effective, if least glamorous, solution.",
      ),
    ],
  ),
  group(
    [
      line("A", "male", "Good morning, everyone. I have an important announcement about the main library."),
      line("A", "male", "Beginning next Monday, the second and third floors will be closed for renovation. The work is expected to last six weeks."),
      line("A", "male", "The first floor will remain open, and all course reserves will be moved to the temporary reading room in the student center."),
      line("A", "male", "Study spaces on the fourth floor will be available until midnight, an hour later than usual, to compensate for the lost seats."),
      line("A", "male", "Books requested through the catalog can still be picked up at the circulation desk on the first floor."),
      line("A", "male", "If you have questions, please contact the library's information desk or check the FAQ on our website."),
    ],
    [
      q(
        "What is the purpose of the announcement?",
        [
          "To explain changes during a library renovation",
          "To announce a new library building",
          "To introduce new library staff",
          "To promote a book sale",
        ],
        "A",
        "The speaker describes the renovation and how services will be affected.",
      ),
      q(
        "Which floors will be closed?",
        [
          "The second and third floors",
          "The first and second floors",
          "The fourth floor only",
          "All floors",
        ],
        "A",
        "The second and third floors will be closed for renovation.",
      ),
      q(
        "Where will course reserves be moved?",
        [
          "To the student center",
          "To the fourth floor",
          "To the circulation desk",
          "To the library's basement",
        ],
        "A",
        "Course reserves will move to the temporary reading room in the student center.",
      ),
      q(
        "Why will the fourth floor stay open later?",
        [
          "To compensate for lost study seats",
          "To host evening lectures",
          "To store new books",
          "To provide computer support",
        ],
        "A",
        "The later hours compensate for the seats lost during renovation.",
      ),
    ],
  ),
  group(
    [
      line("A", "female", "In today's psychology lecture, we'll examine the relationship between sleep and memory."),
      line("A", "female", "For decades, researchers assumed that sleep was a passive state in which the brain simply rested. We now know that the brain is highly active during sleep."),
      line("A", "female", "During deep sleep, the hippocampus replays patterns of activity from the day, transferring information to the cortex for long-term storage."),
      line("A", "female", "This process, called consolidation, is why students who sleep after studying tend to remember more than those who stay awake."),
      line("A", "female", "However, sleep cannot compensate for poor study habits. Material that was never encoded in the first place cannot be consolidated."),
      line("A", "female", "The practical lesson is simple: study actively, space your practice, and then protect your sleep. All three matter."),
    ],
    [
      q(
        "What is the main idea of the lecture?",
        [
          "Sleep actively contributes to memory consolidation.",
          "Sleep is a passive state with no mental activity.",
          "Students should study all night before exams.",
          "Memory cannot be improved after childhood.",
        ],
        "A",
        "The lecturer explains that the brain is active during sleep and consolidates memories.",
      ),
      q(
        "What happens during deep sleep according to the lecture?",
        [
          "The hippocampus replays patterns to transfer information.",
          "The brain stops processing information.",
          "The cortex shuts down completely.",
          "New memories are erased.",
        ],
        "A",
        "She says the hippocampus replays patterns and transfers information to the cortex.",
      ),
      q(
        "Why do students who sleep after studying remember more?",
        [
          "Consolidation strengthens newly formed memories.",
          "They spend less time studying.",
          "They are less stressed by exams.",
          "Sleep increases the amount of material they read.",
        ],
        "A",
        "Consolidation is the process that stabilizes memories after learning.",
      ),
      q(
        "What limitation of sleep does the lecturer mention?",
        [
          "It cannot consolidate material that was never encoded.",
          "It only works for physical skills.",
          "It interferes with long-term storage.",
          "It is less important than caffeine.",
        ],
        "A",
        "She notes that material never encoded cannot be consolidated.",
      ),
    ],
  ),
];
