function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function cap(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function combineSyllables(starts, middles, ends, minParts = 2, maxParts = 3) {
    const count = minParts + Math.floor(Math.random() * (maxParts - minParts + 1));
    let out = pick(starts);
    for (let i = 2; i < count; i++) {
        out += pick(middles);
    }
    out += pick(ends);
    return cap(out);
}

function resolveGender(gender) {
    if (gender === 'male' || gender === 'female') return gender;
    return Math.random() < 0.5 ? 'male' : 'female';
}

export const GENRE_GROUPS = [
    {
        group: 'Fantasy Races',
        items: {
            elf: {
                label: 'Elf',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const starts = ['ae', 'al', 'ar', 'ca', 'cel', 'el', 'er', 'fa', 'gal', 'il', 'la', 'lor', 'ly', 'na', 'syl', 'thal', 'va'];
                    const mids = ['a', 'an', 'ar', 'e', 'el', 'en', 'i', 'il', 'o', 'or', 'u', 'y'];
                    const endsM = ['dor', 'ion', 'lan', 'mar', 'mir', 'nor', 'orn', 'ras', 'rion', 'ron', 'thir', 'val', 'wing'];
                    const endsF = ['a', 'ari', 'iel', 'ielle', 'is', 'la', 'lyn', 'na', 'nea', 'ra', 'ria', 'riel', 'thiel', 'wen'];
                    const sur1 = ['Moon', 'Star', 'Silver', 'Dawn', 'Leaf', 'Mist', 'Sun', 'Night', 'Wind', 'Shadow', 'Frost', 'Gold'];
                    const sur2 = ['whisper', 'breeze', 'walker', 'brook', 'weaver', 'song', 'petal', 'light', 'vale', 'bloom', 'watcher', 'crest'];
                    const first = combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 3);
                    return `${first} ${pick(sur1)}${pick(sur2)}`;
                },
            },
            dwarf: {
                label: 'Dwarf',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const starts = ['ba', 'bo', 'bra', 'bro', 'da', 'do', 'dra', 'du', 'fa', 'go', 'gra', 'gro', 'ka', 'kho', 'mo', 'na', 'tho', 'thu'];
                    const mids = ['g', 'k', 'm', 'n', 'r', 'rg', 'rn', 'th', 'z'];
                    const endsM = ['adin', 'ar', 'din', 'drin', 'gar', 'gim', 'gram', 'grim', 'in', 'li', 'mir', 'mund', 'rak', 'rik', 'rin', 'var'];
                    const endsF = ['a', 'bera', 'da', 'dis', 'dora', 'ga', 'hild', 'ilda', 'ra', 'run', 'trid', 'va', 'wyn'];
                    const sur1 = ['Iron', 'Stone', 'Gold', 'Forge', 'Hammer', 'Deep', 'Crag', 'Granite', 'Copper', 'Anvil', 'Frost', 'Ash'];
                    const sur2 = ['beard', 'fist', 'helm', 'shield', 'delver', 'heart', 'foot', 'brow', 'born', 'breaker', 'grip', 'mantle'];
                    const first = combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 2);
                    return `${first} ${pick(sur1)}${pick(sur2)}`;
                },
            },
            orc: {
                label: 'Orc / Half-Orc',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const starts = ['ag', 'az', 'ba', 'bu', 'da', 'du', 'ga', 'go', 'gra', 'gro', 'ka', 'ko', 'kru', 'ma', 'mo', 'mu', 'na', 'ru', 'sha', 'thra', 'ug', 'ur', 'zu'];
                    const mids = ['g', 'k', 'r', 'rg', 'rk', 'sh', 'z'];
                    const endsM = ['bag', 'dush', 'gash', 'gor', 'grom', 'gul', 'kar', 'luk', 'mok', 'nar', 'rash', 'ruk', 'shak', 'thak', 'zug'];
                    const endsF = ['a', 'ga', 'gha', 'ka', 'la', 'ma', 'na', 'ra', 'sha', 'ura', 'za', 'zra'];
                    const clans = ['Bloodfang', 'Skullcleaver', 'Ironjaw', 'Ashhide', 'Bonebreaker', 'Duskmaul', 'Stormfist', 'Grimscar', 'Blackrock', 'Wartusk'];
                    const first = combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 2);
                    return Math.random() < 0.7 ? `${first} ${pick(clans)}` : first;
                },
            },
            tiefling: {
                label: 'Tiefling / Demon',
                gendered: true,
                generate(gender) {
                    if (gender === 'neutral' || Math.random() < 0.25) {
                        const virtues = ['Art', 'Creed', 'Despair', 'Echo', 'Fear', 'Glory', 'Hope', 'Ideal', 'Mercy', 'Nowhere', 'Open', 'Reverence', 'Sorrow', 'Temerity', 'Torment', 'Valor', 'Weary', 'Zenith'];
                        return pick(virtues);
                    }
                    const g = resolveGender(gender);
                    const starts = ['ak', 'am', 'az', 'ba', 'ca', 'da', 'ka', 'ma', 'me', 'mo', 'na', 'ne', 'or', 'ra', 'sa', 'va', 'xa', 'za'];
                    const mids = ['l', 'm', 'n', 'ph', 'r', 's', 'th', 'v', 'x', 'z'];
                    const endsM = ['akos', 'amen', 'arion', 'ath', 'cis', 'eon', 'ias', 'ius', 'non', 'os', 'pheus', 'rios', 'rius', 'thor', 'xus'];
                    const endsF = ['a', 'akia', 'anthe', 'ath', 'ea', 'ia', 'issa', 'la', 'lia', 'na', 'ne', 'ra', 'ria', 'ris', 'th', 'zea'];
                    return combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 3);
                },
            },
            dragonborn: {
                label: 'Dragonborn / Draconic',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const starts = ['ar', 'ba', 'bha', 'da', 'do', 'dra', 'gha', 'he', 'ka', 'ko', 'kris', 'me', 'na', 'pa', 'ra', 'rho', 'sha', 'ta', 'tho', 'va', 'ver', 'za'];
                    const mids = ['a', 'ar', 'e', 'i', 'o', 'or', 'ra', 'ri', 'u'];
                    const endsM = ['asar', 'ash', 'gar', 'jhan', 'kas', 'kesh', 'mar', 'med', 'nar', 'rax', 'rin', 'sh', 'tar', 'vash', 'xan', 'zar'];
                    const endsF = ['a', 'ara', 'ava', 'ila', 'ira', 'la', 'nala', 'ra', 'ri', 'rish', 'sa', 'sh', 'tha', 'va', 'xira'];
                    const clans = ['Clethtinthiallor', 'Daardendrian', 'Delmirev', 'Drachedandion', 'Fenkenkabradon', 'Kepeshkmolik', 'Kerrhylon', 'Kimbatuul', 'Myastan', 'Nemmonis', 'Norixius', 'Prexijandilin', 'Shestendeliath', 'Turnuroth', 'Verthisathurgiesh', 'Yarjerit'];
                    const first = combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 3);
                    return `${first} ${pick(clans)}`;
                },
            },
            fae: {
                label: 'Fae / Fairy',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const starts = ['ae', 'bri', 'cel', 'da', 'el', 'fae', 'fi', 'glim', 'ivy', 'la', 'li', 'lu', 'ly', 'ma', 'ni', 'ny', 'ob', 'pi', 'row', 'syl', 'ti', 'twi', 'whi', 'zeph'];
                    const mids = ['a', 'e', 'i', 'l', 'm', 'n', 'r', 's', 'w'];
                    const endsM = ['an', 'el', 'en', 'er', 'ian', 'il', 'in', 'is', 'on', 'or', 'yn', 'yr'];
                    const endsF = ['a', 'bell', 'elle', 'ia', 'ie', 'ina', 'is', 'la', 'lily', 'lyn', 'na', 'ra', 'ria', 'wyn'];
                    const epi = ['Dewdrop', 'Mossheart', 'Moonwing', 'Thistle', 'Starlight', 'Clover', 'Frostpetal', 'Willow', 'Bramble', 'Sunbeam'];
                    const first = combineSyllables(starts, mids, g === 'male' ? endsM : endsF, 2, 2);
                    return `${first} ${pick(epi)}`;
                },
            },
            vampire: {
                label: 'Vampire / Gothic Noble',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Alaric', 'Balthazar', 'Cassian', 'Dorian', 'Draven', 'Emilian', 'Fabian', 'Gideon', 'Julian', 'Kaelen', 'Lazarus', 'Lucian', 'Malakor', 'Nikolai', 'Octavian', 'Rafael', 'Sebastian', 'Severin', 'Valen', 'Vladislav'];
                    const female = ['Anastasia', 'Aurelia', 'Carmilla', 'Celestia', 'Cordelia', 'Drusilla', 'Evangeline', 'Genevieve', 'Isolde', 'Lilith', 'Lenore', 'Marcella', 'Morwenna', 'Nadia', 'Octavia', 'Ravenna', 'Seraphina', 'Valeria', 'Vespera', 'Vivienne'];
                    const surnames = ['Blackwood', 'von Carstein', 'DeLaCroix', 'Dracul', 'Duskmourn', 'Graves', 'Hellsing', 'Kravitz', 'Malkov', 'Montague', 'Morvath', 'Nightshade', 'Ravencroft', 'Sangre', 'Stoker', 'Vane', 'Vesper', 'von Krolock'];
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
            human_fantasy: {
                label: 'Medieval / High Fantasy',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Alden', 'Bram', 'Cedric', 'Darian', 'Edric', 'Fletcher', 'Gareth', 'Hadrian', 'Ivor', 'Jorah', 'Kieran', 'Leander', 'Merek', 'Nolan', 'Osric', 'Percival', 'Rowan', 'Stellan', 'Tristan', 'Warrick'];
                    const female = ['Adeline', 'Beatrice', 'Clara', 'Delia', 'Elara', 'Freya', 'Gwendolyn', 'Helena', 'Isobel', 'Jocelyn', 'Katrina', 'Lydia', 'Mirabel', 'Nora', 'Ophelia', 'Rosalind', 'Sabine', 'Talia', 'Vivian', 'Ysolde'];
                    const surnames = ['Ashford', 'Blackthorne', 'Cromwell', 'Dunstan', 'Fairfax', 'Greymane', 'Hawthorne', 'Kensington', 'Langley', 'Mercer', 'Oakley', 'Pendelton', 'Redwyne', 'Sterling', 'Thornton', 'Vance', 'Whitaker', 'Winter'];
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
        },
    },
    {
        group: 'Sci-Fi & Genres',
        items: {
            cyberpunk: {
                label: 'Cyberpunk / Street',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Axel', 'Cade', 'Dante', 'Dex', 'Jax', 'Kade', 'Kai', 'Kuro', 'Leo', 'Nero', 'Orion', 'Raiden', 'Rex', 'Rook', 'Soren', 'Vance', 'Zane', 'Zero'];
                    const female = ['Aria', 'Echo', 'Jinx', 'Kira', 'Luna', 'Maya', 'Nyx', 'Nova', 'Raven', 'Rei', 'Roxy', 'Sable', 'Sora', 'Tala', 'Vesper', 'Vex', 'Yuki', 'Zoe'];
                    const handles = ['Byte', 'Chrome', 'Cipher', 'Crash', 'Flux', 'Ghost', 'Glitch', 'Hex', 'Kestrel', 'Neon', 'Null', 'Pulse', 'Razor', 'Static', 'Vector', 'Wire'];
                    const surnames = ['Cross', 'Kessler', 'Kurosawa', 'Mercer', 'Nakamura', 'Novak', 'Reyes', 'Sato', 'Silva', 'Takahashi', 'Vega', 'Volkov', 'Zhao'];
                    if (Math.random() < 0.35) {
                        return `"${pick(handles)}" ${pick(surnames)}`;
                    }
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
            scifi_alien: {
                label: 'Sci-Fi / Alien',
                gendered: false,
                generate() {
                    const starts = ['ae', 'ax', 'cy', 'ek', 'il', 'ka', 'kry', 'na', 'ny', 'or', 'qa', 'ry', 'sy', 'ta', 'thra', 'va', 've', 'xa', 'xy', 'za', 'zy'];
                    const mids = ['k', 'l', 'n', 'q', 'r', 's', 't', 'v', 'x', 'z', "'"];
                    const ends = ['a', 'an', 'ar', 'ax', 'el', 'en', 'ex', 'ia', 'ik', 'il', 'is', 'ix', 'on', 'or', 'os', 'ox', 'ul', 'un', 'us', 'yx'];
                    const first = combineSyllables(starts, mids, ends, 2, 3);
                    const second = combineSyllables(starts, mids, ends, 2, 2);
                    return Math.random() < 0.5 ? `${first} ${second}` : first;
                },
            },
            pirate: {
                label: 'Pirate / Swashbuckler',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Barnaby', 'Bartholomew', 'Calico', 'Cormac', 'Declan', 'Edward', 'Flint', 'Gideon', 'Hector', 'Jack', 'Morgan', 'Ned', 'Rackham', 'Silas', 'Stede', 'Tobias'];
                    const female = ['Anne', 'Bonny', 'Charlotte', 'Ching', 'Clara', 'Esmeralda', 'Grace', 'Isobel', 'Jeanne', 'Maeve', 'Mary', 'Morgana', 'Nadia', 'Rosita', 'Sadie', 'Scarlet'];
                    const epithets = ['Black', 'Bloody', 'Dead-Eye', 'Ironhook', 'One-Eyed', 'Red', 'Saltbeard', 'Silver', 'Stormborn', 'Two-Swords'];
                    const surnames = ['Bellamy', 'Blackwater', 'Bonnet', 'Drake', 'Flint', 'Hawkins', 'Kidd', 'Low', 'Read', 'Roberts', 'Sparrow', 'Teach', 'Vane', 'Waverly'];
                    const first = pick(g === 'male' ? male : female);
                    return Math.random() < 0.45
                        ? `${pick(epithets)} ${first} ${pick(surnames)}`
                        : `${first} ${pick(surnames)}`;
                },
            },
        },
    },
    {
        group: 'Real-World / Cultural',
        items: {
            english: {
                label: 'English / Modern',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Arthur', 'Benjamin', 'Caleb', 'Daniel', 'Ethan', 'Gabriel', 'Henry', 'Isaac', 'Jack', 'Liam', 'Lucas', 'Mason', 'Nathan', 'Oliver', 'Owen', 'Samuel', 'Theodore', 'Thomas', 'William', 'Wyatt'];
                    const female = ['Alice', 'Amelia', 'Charlotte', 'Chloe', 'Claire', 'Eleanor', 'Elizabeth', 'Emma', 'Evelyn', 'Grace', 'Hannah', 'Hazel', 'Lily', 'Lucy', 'Maya', 'Nora', 'Olivia', 'Ruby', 'Sophia', 'Violet'];
                    const surnames = ['Adams', 'Baker', 'Bennett', 'Brooks', 'Carter', 'Clark', 'Collins', 'Cooper', 'Edwards', 'Evans', 'Foster', 'Gray', 'Hall', 'Hayes', 'Howard', 'Hughes', 'Morgan', 'Parker', 'Reed', 'Taylor', 'Walker', 'Wright'];
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
            japanese: {
                label: 'Japanese',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Akira', 'Daiki', 'Haruto', 'Hayato', 'itsuki', 'Kaito', 'Kenji', 'Kenshin', 'Makoto', 'Minato', 'Ren', 'Riku', 'Ryota', 'Shinji', 'Sora', 'Takumi', 'Tatsuya', 'Yuto'];
                    const female = ['Aoi', 'Ayaka', 'Chihiro', 'Hana', 'Haruka', 'Hina', 'Kaede', 'Kasumi', 'Koharu', 'Mai', 'Mei', 'Mio', 'Misaki', 'Nanami', 'Rina', 'Sakura', 'Yui', 'Yuna'];
                    const surnames = ['Aoki', 'Fujimoto', 'Goto', 'Hayashi', 'Inoue', 'Ishikawa', 'Ito', 'Kato', 'Kobayashi', 'Matsumoto', 'Morita', 'Nakamura', 'Saito', 'Sasaki', 'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Yamamoto'];
                    return `${pick(surnames)} ${cap(pick(g === 'male' ? male : female))}`;
                },
            },
            nordic: {
                label: 'Nordic / Viking',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Anders', 'Asger', 'Bjorn', 'Einar', 'Erik', 'Fenris', 'Gunnar', 'Hakon', 'Harald', 'Ivar', 'Leif', 'Magnus', 'Olaf', 'Ragnar', 'Sigurd', 'Soren', 'Torsten', 'Ulf', 'Vidar'];
                    const female = ['Astrid', 'Brynja', 'Dagny', 'Eira', 'Freja', 'Gudrun', 'Helga', 'Ingrid', 'Jorunn', 'Kara', 'Liv', 'Ragnhild', 'Runa', 'Sif', 'Signe', 'Sigrid', 'Solveig', 'Thyra', 'Yrsa'];
                    const roots = ['Arne', 'Bjorn', 'Eirik', 'Gunnar', 'Hakon', 'Halvor', 'Knut', 'Leif', 'Olaf', 'Ragnar', 'Sigurd', 'Tor'];
                    const suffix = g === 'male' ? 'son' : 'dottir';
                    return `${pick(g === 'male' ? male : female)} ${pick(roots)}${suffix}`;
                },
            },
            slavic: {
                label: 'Slavic / Eastern Euro',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Aleksei', 'Anton', 'Bogdan', 'Boris', 'Dmitri', 'Fyodor', 'Igor', 'Ivan', 'Kazimir', 'Kirill', 'Maksim', 'Mikhail', 'Nikolai', 'Pavel', 'Sergei', 'Viktor', 'Vladimir', 'Yuri'];
                    const female = ['Alina', 'Anastasia', 'Daria', 'Ekaterina', 'Elena', 'Irina', 'Katarina', 'Ludmila', 'Marina', 'Milena', 'Nadia', 'Natasha', 'Oksana', 'Olga', 'Svetlana', 'Tatiana', 'Vera', 'Zoya'];
                    const surnames = ['Belov', 'Chernov', 'fedorov', 'Ivanov', 'Kovalev', 'Kozlov', 'Lebedev', 'Morozov', 'Novikov', 'Orlov', 'Pavlov', 'Petrov', 'Popov', 'Smirnov', 'Sokolov', 'Volkov', 'Voronov', 'Zaitsev'];
                    const sur = cap(pick(surnames)) + (g === 'female' ? 'a' : '');
                    return `${pick(g === 'male' ? male : female)} ${sur}`;
                },
            },
            arabic: {
                label: 'Arabic / Middle Eastern',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Amir', 'Farid', 'Hakim', 'Hassan', 'Ibrahim', 'Idris', 'Jabir', 'Karim', 'Khalid', 'Malik', 'Nadir', 'Omar', 'Qasim', 'Rashid', 'Samir', 'Tariq', 'Zayd', 'Zahir'];
                    const female = ['Aaliyah', 'Amina', 'Dalia', 'Farah', 'Fatima', 'Hana', 'Jamilah', 'Layla', 'Mariam', 'Nadia', 'Noor', 'Rania', 'Salma', 'Samira', 'Soraya', 'Yasmin', 'Zahra', 'Zaynab'];
                    const surnames = ['Al-Amin', 'Al-Farsi', 'Al-Hakim', 'Al-Mansoor', 'Al-Masri', 'Al-Rashid', 'Al-Zahrani', 'Barakat', 'Darwish', 'Haddad', 'Khoury', 'Nassar', 'Qureshi', 'Suleiman'];
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
            celtic: {
                label: 'Celtic / Irish & Scottish',
                gendered: true,
                generate(gender) {
                    const g = resolveGender(gender);
                    const male = ['Aidan', 'Brennan', 'Callum', 'Ciaran', 'Conor', 'Cormac', 'Declan', 'Diarmuid', 'Duncan', 'Ewan', 'Fergus', 'Finn', 'Gavin', 'Lachlan', 'Liam', 'Niall', 'Oisin', 'Rory'];
                    const female = ['Aideen', 'Aileen', 'Aoife', 'Brigid', 'Catriona', 'Ciara', 'Deirdre', 'Eilis', 'Fiona', 'Grainne', 'Iona', 'Maeve', 'Moira', 'Niamh', 'Orla', 'Roisin', 'Saoirse', 'Siobhan'];
                    const surnames = ['Byrne', 'Campbell', 'Doyle', 'Farrell', 'Fraser', 'Gallagher', 'Kavanagh', 'MacLeod', 'McCarthy', 'McGregor', 'Murphy', "O'Brien", "O'Connor", "O'Sullivan", 'Quinn', 'Ryan', 'Stewart', 'Walsh'];
                    return `${pick(g === 'male' ? male : female)} ${pick(surnames)}`;
                },
            },
        },
    },
    {
        group: 'Places & Factions',
        items: {
            tavern: {
                label: 'Tavern / Inn',
                gendered: false,
                generate() {
                    const adj = ['Brass', 'Broken', 'Crimson', 'Drunken', 'Gilded', 'Golden', 'Hungry', 'Jolly', 'Laughing', 'Prancing', 'Rusty', 'Salty', 'Silver', 'Sleeping', 'Wandering', 'Weeping'];
                    const noun = ['Anchor', 'Barrel', 'Boar', 'Crow', 'Dragon', 'Flagon', 'Griffin', 'Hart', 'Hound', 'Lantern', 'Mermaid', 'Raven', 'Stag', 'Tankard', 'Unicorn', 'Wyvern'];
                    const end = ['Inn', 'Tavern', 'Alehouse', 'Pub', 'Rest', ''];
                    const suffix = pick(end);
                    return `The ${pick(adj)} ${pick(noun)}${suffix ? ' ' + suffix : ''}`;
                },
            },
            city: {
                label: 'City / Kingdom',
                gendered: false,
                generate() {
                    const starts = ['ael', 'al', 'ar', 'bel', 'cae', 'cor', 'dal', 'dor', 'el', 'fal', 'gal', 'hal', 'ir', 'kae', 'lor', 'mar', 'nor', 'os', 'rav', 'sol', 'val', 'ver', 'win'];
                    const mids = ['a', 'e', 'i', 'o', 'en', 'or', 'ar', 'an'];
                    const ends = ['berg', 'dale', 'dor', 'fall', 'ford', 'garde', 'haven', 'helm', 'hold', 'ia', 'mark', 'mire', 'reach', 'shire', 'spire', 'vale', 'watch', 'wood'];
                    return combineSyllables(starts, mids, ends, 2, 3);
                },
            },
            guild: {
                label: 'Guild / Order / Faction',
                gendered: false,
                generate() {
                    const prefix = ['Brotherhood', 'Circle', 'Conclave', 'Covenant', 'Fellowship', 'Guild', 'Knights', 'League', 'Order', 'Syndicate', 'Vanguard', 'Watchers'];
                    const adj = ['Amber', 'Ashen', 'Azure', 'Crimson', 'Emerald', 'Eternal', 'Gilded', 'Iron', 'Obsidian', 'Shattered', 'Silent', 'Silver', 'Twilight', 'Verdant'];
                    const noun = ['Blade', 'Chalice', 'Crown', 'Dawn', 'Flame', 'Flame', 'Griffin', 'Lotus', 'Moon', 'Rose', 'Shield', 'Star', 'Sun', 'Veil'];
                    return `The ${pick(prefix)} of the ${pick(adj)} ${pick(noun)}`;
                },
            },
        },
    },
];

export function findGenre(genreId) {
    for (const group of GENRE_GROUPS) {
        if (Object.hasOwn(group.items, genreId)) {
            return group.items[genreId];
        }
    }
    return null;
}

export function generateSingleName(genreId, gender = 'random') {
    const genre = findGenre(genreId) ?? GENRE_GROUPS[0].items.elf;
    return genre.generate(gender);
}
