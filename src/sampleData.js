// Sample notes and pre-made results for demo mode.
// Demo mode works with no internet and no API key, which is useful as a backup during a live presentation.
// The demo results were written by hand to match the sample notes; they did NOT come from the AI.

export const SAMPLE_NAME = 'Sample notes: Biology, Cell Structure and Function';

export const SAMPLE_NOTES = `Cell Theory and Types of Cells
Cell theory has three main ideas. All living things are made of one or more cells. The cell is the basic unit of structure and function in living things. All cells come from cells that already exist. There are two main types of cells: prokaryotic cells and eukaryotic cells.

Prokaryotic Cells
Prokaryotic cells do not have a nucleus. Their DNA is found in an area called the nucleoid. Bacteria and archaea are prokaryotes. Prokaryotic cells are small, usually 1 to 10 micrometers across. They have ribosomes, a plasma membrane, and most have a cell wall.

Eukaryotic Cells
Eukaryotic cells have a nucleus surrounded by a nuclear envelope. They also have membrane-bound organelles, which are small structures that do special jobs. Animals, plants, fungi, and protists are made of eukaryotic cells. Eukaryotic cells are larger, usually 10 to 100 micrometers across.

The Plasma Membrane
The plasma membrane surrounds every cell. It is made of a phospholipid bilayer with proteins in it. The membrane is selectively permeable, which means it lets some substances in and keeps others out. Scientists describe it with the fluid mosaic model because the parts can move.

The Nucleus
The nucleus holds the cell's DNA, which is organized into chromosomes. It is often called the control center of the cell. Inside the nucleus is the nucleolus, which makes ribosomal RNA. Nuclear pores in the nuclear envelope control what moves in and out of the nucleus.

Ribosomes and the Endoplasmic Reticulum
Ribosomes make proteins. The endoplasmic reticulum (ER) is a network of membranes. Rough ER has ribosomes on its surface and makes proteins that will be sent out of the cell or placed in membranes. Smooth ER has no ribosomes. It makes lipids and helps remove toxins.

The Golgi Apparatus
The Golgi apparatus receives proteins from the ER. It changes, sorts, and packages the proteins into vesicles. Vesicles are small sacs that carry materials to other parts of the cell or to the cell surface. The Golgi apparatus is often compared to a post office.

Mitochondria
Mitochondria carry out cellular respiration, which turns the energy in food into ATP. ATP is the main energy molecule that the cell uses. Mitochondria have their own DNA. The endosymbiotic theory says mitochondria came from bacteria that started living inside larger cells long ago.

Plant Cells
Plant cells have three structures that animal cells do not have. A cell wall made of cellulose gives support and shape. Chloroplasts carry out photosynthesis, which uses light energy to make sugar. A large central vacuole stores water and helps the plant stay firm.`;

export const SAMPLE_RESULT = {
  title: 'Cell Structure and Function',
  summary: [
    { point: 'Cell theory says all living things are made of cells, the cell is the basic unit of life, and new cells come only from existing cells.', sources: ['S1'] },
    { point: 'Prokaryotic cells (bacteria and archaea) have no nucleus; their DNA sits in the nucleoid. They are small, about 1 to 10 micrometers.', sources: ['S2'] },
    { point: 'Eukaryotic cells have a nucleus and membrane-bound organelles. They are larger, about 10 to 100 micrometers.', sources: ['S3'] },
    { point: 'The plasma membrane is a selectively permeable phospholipid bilayer, described by the fluid mosaic model.', sources: ['S4'] },
    { point: 'The nucleus stores DNA in chromosomes and controls the cell; the nucleolus makes ribosomal RNA.', sources: ['S5'] },
    { point: 'Proteins are made by ribosomes, processed in the rough ER, then sorted and packaged by the Golgi apparatus into vesicles.', sources: ['S6', 'S7'] },
    { point: 'Mitochondria make ATP through cellular respiration and have their own DNA, which supports the endosymbiotic theory.', sources: ['S8'] },
    { point: 'Plant cells also have a cellulose cell wall, chloroplasts for photosynthesis, and a large central vacuole.', sources: ['S9'] },
  ],
  vocabulary: [
    { term: 'Prokaryotic cell', definition: 'A cell with no nucleus. Its DNA is in the nucleoid. Example: bacteria.', sources: ['S2'] },
    { term: 'Eukaryotic cell', definition: 'A cell with a nucleus and membrane-bound organelles. Example: animal and plant cells.', sources: ['S3'] },
    { term: 'Organelle', definition: 'A small structure inside a cell that does a special job.', sources: ['S3'] },
    { term: 'Selectively permeable', definition: 'Lets some substances pass through and keeps others out.', sources: ['S4'] },
    { term: 'Nucleolus', definition: 'The part inside the nucleus that makes ribosomal RNA.', sources: ['S5'] },
    { term: 'Endoplasmic reticulum (ER)', definition: 'A network of membranes. Rough ER makes proteins; smooth ER makes lipids and removes toxins.', sources: ['S6'] },
    { term: 'Vesicle', definition: 'A small sac that carries materials inside the cell or to the cell surface.', sources: ['S7'] },
    { term: 'ATP', definition: 'The main energy molecule that the cell uses. Mitochondria make it.', sources: ['S8'] },
    { term: 'Photosynthesis', definition: 'The process in chloroplasts that uses light energy to make sugar.', sources: ['S9'] },
  ],
  flashcards: [
    { front: 'What are the three ideas of cell theory?', back: 'All living things are made of cells; the cell is the basic unit of life; all cells come from existing cells.', sources: ['S1'] },
    { front: 'Where is the DNA in a prokaryotic cell?', back: 'In an area called the nucleoid (there is no nucleus).', sources: ['S2'] },
    { front: 'Name four groups made of eukaryotic cells.', back: 'Animals, plants, fungi, and protists.', sources: ['S3'] },
    { front: 'What is the plasma membrane made of?', back: 'A phospholipid bilayer with proteins in it.', sources: ['S4'] },
    { front: 'What do nuclear pores do?', back: 'They control what moves in and out of the nucleus.', sources: ['S5'] },
    { front: 'Rough ER vs. smooth ER', back: 'Rough ER has ribosomes and makes proteins. Smooth ER has no ribosomes; it makes lipids and removes toxins.', sources: ['S6'] },
    { front: 'Why is the Golgi apparatus compared to a post office?', back: 'It sorts and packages proteins into vesicles and sends them where they need to go.', sources: ['S7'] },
    { front: 'What does the endosymbiotic theory say?', back: 'Mitochondria came from bacteria that began living inside larger cells long ago.', sources: ['S8'] },
    { front: 'Which three structures do plant cells have that animal cells do not?', back: 'A cell wall, chloroplasts, and a large central vacuole.', sources: ['S9'] },
  ],
  quiz: [
    { question: 'Which type of cell has NO nucleus?', options: ['Plant cell', 'Prokaryotic cell', 'Animal cell', 'Fungus cell'], answerIndex: 1, explanation: 'Prokaryotic cells, like bacteria, keep their DNA in the nucleoid instead of a nucleus.', sources: ['S2'] },
    { question: 'What does "selectively permeable" mean?', options: ['The membrane lets everything in', 'The membrane lets nothing in', 'The membrane lets some substances in and keeps others out', 'The membrane makes proteins'], answerIndex: 2, explanation: 'A selectively permeable membrane controls what can pass through it.', sources: ['S4'] },
    { question: 'Which organelle packages proteins into vesicles?', options: ['Golgi apparatus', 'Nucleolus', 'Smooth ER', 'Chloroplast'], answerIndex: 0, explanation: 'The Golgi apparatus changes, sorts, and packages proteins from the ER into vesicles.', sources: ['S7'] },
    { question: 'What is the main job of mitochondria?', options: ['Making sugar from light', 'Storing water', 'Making ribosomal RNA', 'Making ATP through cellular respiration'], answerIndex: 3, explanation: 'Mitochondria turn the energy in food into ATP.', sources: ['S8'] },
    { question: 'What is a plant cell wall made of?', options: ['Phospholipids', 'Cellulose', 'Protein', 'DNA'], answerIndex: 1, explanation: 'The notes say plant cell walls are made of cellulose.', sources: ['S9'] },
  ],
  conceptMap: {
    nodes: [
      { id: 'n1', label: 'Cells' },
      { id: 'n2', label: 'Prokaryotic cells' },
      { id: 'n3', label: 'Eukaryotic cells' },
      { id: 'n4', label: 'Plasma membrane' },
      { id: 'n5', label: 'Nucleus' },
      { id: 'n6', label: 'Ribosomes' },
      { id: 'n7', label: 'Endoplasmic reticulum' },
      { id: 'n8', label: 'Golgi apparatus' },
      { id: 'n9', label: 'Mitochondria' },
      { id: 'n10', label: 'Plant cell parts' },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'type' },
      { from: 'n1', to: 'n3', label: 'type' },
      { from: 'n1', to: 'n4', label: 'surrounded by' },
      { from: 'n2', to: 'n6', label: 'has' },
      { from: 'n3', to: 'n5', label: 'has' },
      { from: 'n3', to: 'n9', label: 'has' },
      { from: 'n3', to: 'n10', label: 'includes' },
      { from: 'n6', to: 'n7', label: 'on rough' },
      { from: 'n7', to: 'n8', label: 'sends proteins to' },
    ],
  },
};
