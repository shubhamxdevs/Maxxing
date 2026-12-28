# Ascend | Phase 2 | Categories

## Try the library

Download the standalone HTML preview and open it in Chrome or Edge. It starts on Categories. The preview uses browser storage, including for demo admin changes. No production login is required. Use a desktop browser if a mobile file viewer blocks JavaScript.

1. Search **Oxford**. The first two results explain the shirt and the shoe separately. Open one and use Back to recover the search.
2. Choose **Shirts**, then **Fabric**. Open **Linen** for a quick identification check and an example from the catalogue.
3. In **Shop**, select **Filter by topic**, then **Linen** under Shirts. Add **Casual** to narrow the result to pieces tagged with both traits. The available options depend on matching products.
4. Open **Styles** and select **Indo-Western**. Follow **View style guide** to the outfit. The photos illustrate a look. Individual items can differ.
5. In the preview, open **Content admin** from the mobile menu or use the #admin route. In **Products**, edit any product and open **Link learning topics**. You can choose multiple topics or clear them. Publishing in the preview only changes this browser.

## Run the full project

Extract the ZIP into a new folder. Open the folder containing package.json in VS Code and use Node.js 22.13 or later.

```bash
npm ci
npm run dev
```

Open [Categories](http://localhost:5173/#categories) on the same computer. The server listens on loopback only. Without database environment variables it uses local files in the data folder. No production credentials are required for testing. Keep existing databases and local data separate from this fresh test.

Run each command from the project root as needed.

| Command | What it does |
| --- | --- |
| npm run check | Type-checks the project |
| npm test | Runs the regression suite. PostgreSQL tests skip unless TEST_DATABASE_URL points to a disposable local PostgreSQL server with database creation permission |
| npm run build | Creates dist, including 27 pre-rendered style guides |
| npm start | Serves the build through the local Express server |
| npm run portable | Creates Ascend.html with the offline demo |

## Content and compatibility

The library has 87 topics across Styles (27), Watches (10), Shirts (12), Pants (12), Shoes (12), Grooming (6) and Accessories (8). All entries have an identification cue and a practical tip. Full teaching pages with three pairings, seasonal guidance, prices and care are planned for Phase 3.

- Topic text, search aliases and example mappings live in src/fashion/library/topics.ts. Topic keys are scoped by family, so both types of Oxford can have distinct links. The learning library is independent of shop inventory. Topics stay available without seller listings.
- The outfit and guide IDs in src/fashion/looks.js are permanent. Keep these IDs and slugs when rearranging entries. The 18 original style pages and 21 original outfit IDs remain in place. There are now 30 outfits.
- The 15 new WebP images are AI-generated style references. The diagrams are simplified teaching illustrations. Existing prices are approximate and retailer information has not been reverified.
- Content admin edits product associations. The taxonomy and its short teaching copy are maintained in the source. Missing topic selections on an older product use the built-in defaults. An explicit empty array clears the associations.
- Incomplete product records are omitted from public cards. Owners can still edit or hide them. No records were deleted.
- No database migration is needed. For a future deployment, update the Render backend before the Vercel frontend so the optional product topics field is accepted. The deployment configuration and authentication rules are unchanged. Nothing was deployed in this phase.

The source snapshot is based on commit 06063791a05aeb06dd4cf914b790477e449b90b1. The project includes the older study modules for compatibility.
