-- Seed data for Story Co-Writer Agent MVP Demo

-- Sample Story with Director Controls
INSERT INTO stories (title, genre, tone, pov, creativity_level, synopsis, setting, status)
VALUES (
    'The Shattered Crown',
    'Fantasy',
    'Dark',
    'Third Person',
    7,
    'In a world where magic is drawn from shattered fragments of an ancient crown, a reluctant heir must reunite the pieces before a rising darkness consumes all.',
    'The kingdom of Verath, a medieval realm where crystalline crown fragments grant magical abilities to their bearers.',
    'active'
);

-- Characters
INSERT INTO characters (story_id, name, role, description, backstory, traits)
VALUES
(1, 'Kael Ashford', 'protagonist', 
 'A young blacksmith turned reluctant heir to the throne of Verath. Tall with dark hair and a scar across his left cheek.',
 'Raised by his uncle after his parents were killed during the Crown Shattering. Never knew his royal lineage until a dying knight revealed the truth.',
 '["brave", "stubborn", "compassionate", "self-doubting", "skilled with a hammer"]'::jsonb),
(1, 'Sera Nighthollow', 'deuteragonist',
 'A shadow mage and former thief who joins Kael on his quest. Lithe and quick with silver-streaked black hair.',
 'Born in the slums of Verath''s capital. Discovered her shadow magic at age twelve when she accidentally killed a man who attacked her. Has been running from that moment ever since.',
 '["cunning", "loyal", "haunted", "quick-witted", "distrustful of authority"]'::jsonb);

-- Relationships
INSERT INTO relationships (story_id, character1_id, character2_id, relationship_type, description)
VALUES
(1, 1, 2, 'allies', 'Initially distrustful partners who develop a deep bond through shared danger. Sera is the first person Kael trusts with the secret of his heritage.');

-- World Rules
INSERT INTO world_rules (story_id, category, rule_name, rule_description)
VALUES
(1, 'magic', 'Crown Fragment Magic', 'Magic can only be wielded by those who possess a fragment of the Shattered Crown. Each fragment grants a different type of magic. Using a fragment slowly corrupts the bearer unless they are of royal blood.'),
(1, 'magic', 'Shadow Magic', 'Shadow magic does not require a crown fragment — it is an innate ability that manifests in one in ten thousand people. Shadow mages are feared and hunted by the Crown Guard.'),
(1, 'geography', 'The Veil', 'A wall of perpetual darkness at the northern border of Verath. Nothing that enters the Veil has ever returned. The darkness is slowly expanding southward.'),
(1, 'politics', 'The Crown Guard', 'An elite military order that controls the largest collection of crown fragments. They rule Verath in the absence of a true monarch and suppress all magic users outside their ranks.');

-- Story Chapter
INSERT INTO story_chapters (story_id, chapter_number, title, content, summary)
VALUES
(1, 1, 'The Forge and the Flame',
 'The hammer fell with a rhythm that matched Kael''s heartbeat. Sparks danced like tiny stars in the dim forge, each one a brief flare of light against the soot-stained walls. He had shaped a thousand blades in this room, but tonight the steel felt different beneath his hands — alive, almost, humming with a resonance he couldn''t name.

"Kael." His uncle''s voice cut through the rhythmic clanging. Marcus stood in the doorway, his weathered face unusually pale in the firelight. Behind him, rain hammered the cobblestones of Ashford''s lower quarter.

"I''m almost done with the order—"

"Leave it." Marcus crossed the forge in three strides and gripped Kael''s shoulder. "There''s a man at the door. A knight. He''s dying, boy, and he''s asking for you by name."

The knight lay on the kitchen floor, his armor cracked like an eggshell, dark blood pooling beneath him. His eyes found Kael with an intensity that made the young blacksmith take a step back.

"You have your mother''s eyes," the knight whispered. "Elara''s eyes. I served her before the Shattering." He reached into the folds of his ruined cloak and produced something that caught the firelight — a fragment of crystal, no larger than a thumb, pulsing with a faint inner radiance.

"Take it," the knight said. "You are the last of the blood. The Crown Guard... they''re coming. They know."',
 'Kael Ashford, a blacksmith, is visited by a dying knight who reveals Kael is the last heir to the throne of Verath. The knight gives Kael a fragment of the Shattered Crown and warns that the Crown Guard is coming for him.');

-- Story Bible entries
INSERT INTO story_bible (story_id, category, key, value)
VALUES
(1, 'characters', 'Kael Ashford', 'Protagonist. Young blacksmith, secret heir to throne. Has crown fragment. Brave but self-doubting.'),
(1, 'characters', 'Sera Nighthollow', 'Deuteragonist. Shadow mage and former thief. Kael''s trusted ally.'),
(1, 'world', 'Crown Fragment Magic', 'Magic requires crown fragments. Corrupts non-royal bearers. Different fragments = different magic types.'),
(1, 'world', 'The Veil', 'Expanding wall of darkness at northern border. Nothing returns from it.'),
(1, 'timeline', 'The Shattering', 'Ancient event that broke the crown into fragments. Led to current political order.');

-- Timeline Events
INSERT INTO story_timeline (story_id, chapter_id, event_title, event_description, event_order)
VALUES
(1, NULL, 'The Shattering', 'The ancient crown was shattered, scattering fragments across Verath and ending the royal bloodline — or so everyone believed.', 1),
(1, NULL, 'Rise of the Crown Guard', 'In the power vacuum after the Shattering, the Crown Guard seized control and began hoarding fragments.', 2),
(1, 1, 'The Dying Knight', 'A wounded knight arrives at Kael''s forge, reveals his heritage, and gives him a crown fragment.', 3);
