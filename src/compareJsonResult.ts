import { readFileSync } from 'node:fs';

type SlugObject = {
    slug: string;
};

type Entry = {
    base: SlugObject;
    same: SlugObject[];
    different: {
        base: SlugObject;
        same: SlugObject[];
    }[];
};

type SlugGroups = {
    base: Set<string>;
    same: Set<string>;
    different: Set<string>;
};

function extractSlugs(data: Entry[]): SlugGroups {
    const result: SlugGroups = {
        base: new Set(),
        same: new Set(),
        different: new Set(),
    };

    for (const entry of data) {
        result.base.add(entry.base.slug);

        for (const item of entry.same) {
            result.same.add(item.slug);
        }

        for (const item of entry.different) {
            result.different.add(item.base.slug);

            for (const same of item.same) {
                result.different.add(same.slug);
            }
        }
    }

    return result;
}

const file1 = JSON.parse(readFileSync('./generated/data/pokemon-setting.json', 'utf-8')) as Entry[];

const file2 = JSON.parse(
    readFileSync('./generated/data/new-pokemon-setting.json', 'utf-8'),
) as Entry[];

const groups1 = extractSlugs(file1);
const groups2 = extractSlugs(file2);

const categories = ['base', 'same', 'different'] as const;
type Category = (typeof categories)[number];

function getCategory(groups: SlugGroups, slug: string): Category | undefined {
    return categories.find((category) => groups[category].has(slug));
}

const allSlugs = new Set([
    ...categories.flatMap((category) => [...groups1[category]]),
    ...categories.flatMap((category) => [...groups2[category]]),
]);

type Comparison = {
    slug: string;
    file1: Category | '-' | string;
    file2: Category | '-' | string;
    change: string;
};

const results: Comparison[] = [...allSlugs]
    .map((slug) => {
        const file1Category = getCategory(groups1, slug) ?? '-';
        const file2Category = getCategory(groups2, slug) ?? '-';

        let change: string;

        if (file1Category === '-') {
            change = `Nouveau (${file2Category})`;
        } else if (file2Category === '-') {
            change = `Disparu (${file1Category})`;
        } else if (file1Category === file2Category) {
            change = 'Inchangé';
        } else {
            change = `${file1Category} → ${file2Category}`;
        }

        return {
            slug,
            file1: file1Category,
            file2: file2Category,
            change,
        };
    })
    .filter((result) => result.change !== 'Inchangé')
    .sort((a, b) => a.change.localeCompare(b.change));

console.table(results);

console.log('\nRésumé :');

for (const category of categories) {
    console.log(
        `${category}: fichier 1 = ${groups1[category].size}, fichier 2 = ${groups2[category].size}`,
    );
}

console.log(`\nTotal de variations : ${results.length}`);
