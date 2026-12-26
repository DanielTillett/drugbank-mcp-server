# Unofficial DrugBank MCP server

Search a local DrugBank database for drugs, categories, products and recorded interactions.

The code build does not supply data. Standalone use requires `data/drugbank.db`. BioClaw needs a closed, checkpointed database. Its integration tests use synthetic records.

## Connect a client

Use Node.js 26 or later. Run these commands in the repository directory.

```sh
npm ci
npm run build:code
```

Replace `/absolute/path/to` with the directory that contains your checkout. Add this entry to your client’s Model Context Protocol (MCP) configuration. The client starts the server over standard input and output.

```json
{
  "mcpServers": {
    "drugbank": {
      "command": "node",
      "args": [
        "/absolute/path/to/drugbank-mcp-server/build/index.js"
      ]
    }
  }
}
```

## Try a request

Select `drugbank_info` in your MCP client. Pass this JSON as the tool arguments.

```json
{
  "method": "search_by_name",
  "query": "Acetylsalicylic"
}
```

## Use with BioClaw

Set `DRUGBANK_MCP_SERVER_PATH` in BioClaw’s `.env` to the absolute path of this checkout. Run `npm run test:drug-regulatory` from BioClaw to check the [whole suite](https://github.com/DanielTillett/bioclaw/blob/main/docs/servers.md). Prepare the other servers in the suite first.

## Operation reference

The server exposes 1 tool and 16 operations.

### `drugbank_info`

Pass one of these values in `method`. Use `tools/list` to check the input schema. Each row shows the other fields in one example request. A dash means the example used only `method`.

| Method | Example fields |
| --- | --- |
| `search_by_name` | `query` |
| `get_drug_details` | `drugbank_id` |
| `search_by_indication` | `query` |
| `search_by_target` | `target` |
| `get_drug_interactions` | `drugbank_id` |
| `search_by_atc_code` | `code` |
| `get_pathways` | `drugbank_id` |
| `search_by_structure` | `smiles` |
| `get_products` | `drugbank_id` |
| `search_by_category` | `category` |
| `get_external_identifiers` | `drugbank_id` |
| `search_by_halflife` | `min_hours`, `max_hours` |
| `get_similar_drugs` | `drugbank_id` |
| `search_by_carrier` | `carrier` |
| `search_by_transporter` | `transporter` |
| `get_salts` | `drugbank_id` |

## Local data

The code build leaves the database unchanged. If you have a licensed XML export, place it at `data/full database.xml`. Stop the server and back up your existing database before running `npm run build`. This command builds `data/drugbank.db` and copies the server code. Keep both the XML file and the database out of Git.

## Method examples
Single unified tool with multiple methods accessed via the `method` parameter.

### Methods

#### 1. search_by_name
Search drugs by name (supports partial matching).

**Note**: DB uses chemical names as primary identifiers. Search for "Acetylsalicylic" to find aspirin, "Ibuprofen" not "Advil", etc.

```json
{
  "method": "search_by_name",
  "query": "Acetylsalicylic",
  "limit": 20
}
```

#### 2. get_drug_details
Get complete drug information by DB ID.

```json
{
  "method": "get_drug_details",
  "drugbank_id": "EXPT00475"
}
```

Returns full drug record including:
- All identifiers (DB ID, CAS, UNII)
- Clinical information (indication, mechanism, toxicity)
- Pharmacokinetics (absorption, metabolism, half-life)
- Chemical properties
- Interactions (drug-drug, food)
- Targets and enzymes

#### 3. search_by_indication
Find drugs by medical indication.

```json
{
  "method": "search_by_indication",
  "query": "pain",
  "limit": 20
}
```

#### 4. search_by_target
Find drugs by target protein/enzyme.

```json
{
  "method": "search_by_target",
  "target": "COX-2",
  "limit": 20
}
```

#### 5. get_drug_interactions
Get all drug-drug interactions for a specific drug.

```json
{
  "method": "get_drug_interactions",
  "drugbank_id": "DB00945"
}
```

#### 6. search_by_atc_code
Search by ATC (Anatomical Therapeutic Chemical) classification code.

```json
{
  "method": "search_by_atc_code",
  "code": "N02BA",
  "limit": 20
}
```

#### 7. get_pathways
Get metabolic pathways for a drug.

```json
{
  "method": "get_pathways",
  "drugbank_id": "DB00945"
}
```

#### 8. search_by_structure
Search by chemical structure (SMILES or InChI).

```json
{
  "method": "search_by_structure",
  "smiles": "CC(=O)Oc1ccccc1C(=O)O",
  "limit": 20
}
```

#### 9. get_products
Get market products for a drug (brand names, manufacturers).

```json
{
  "method": "get_products",
  "drugbank_id": "DB00945",
  "country": "US"
}
```

#### 10. search_by_category
Search drugs by therapeutic category.

```json
{
  "method": "search_by_category",
  "category": "Anti-inflammatory",
  "limit": 20
}
```

#### 11. get_external_identifiers
Get cross-database identifiers (PubChem, ChEMBL, KEGG, RxCUI, etc.) and structure identifiers.

```json
{
  "method": "get_external_identifiers",
  "drugbank_id": "DB02351"
}
```

#### 12. search_by_halflife
Find drugs by elimination half-life range (in hours). Useful for dosing considerations.

```json
{
  "method": "search_by_halflife",
  "min_hours": 12,
  "max_hours": 48,
  "limit": 20
}
```

#### 13. get_similar_drugs
Find drugs similar to a reference drug based on shared targets, categories, and ATC codes. Uses Jaccard similarity scoring.

```json
{
  "method": "get_similar_drugs",
  "drugbank_id": "APRD00003",
  "limit": 20
}
```

Returns similarity scores with breakdown by:
- **target_similarity**: Shared protein/enzyme targets (50% weight)
- **category_similarity**: Shared therapeutic categories (30% weight)
- **atc_similarity**: Shared ATC classification codes (20% weight)

#### 14. search_by_carrier
Find drugs by carrier protein (proteins that transport drugs in the body, like albumin).

```json
{
  "method": "search_by_carrier",
  "carrier": "Albumin",
  "limit": 20
}
```

#### 15. search_by_transporter
Find drugs by transporter protein (membrane proteins that move drugs across cell membranes).

```json
{
  "method": "search_by_transporter",
  "transporter": "P-glycoprotein",
  "limit": 20
}
```

#### 16. get_salts
Get salt forms for a drug (different chemical forms like hydrochloride, sulfate).

```json
{
  "method": "get_salts",
  "drugbank_id": "DB00007"
}
```

## Example requests

Once configured, you can ask Claude:

- "Find information about acetylsalicylic acid using DB" (aspirin's chemical name)
- "Search DB for drugs containing ibuprofen"
- "What drugs interact with warfarin?"
- "Show me all drugs that target COX-2"
- "Find drugs used for treating hypertension"
- "What are the metabolic pathways for acetylsalicylic acid?"
- "Find drugs similar to Nelfinavir" (HIV protease inhibitor)
- "What are the external identifiers for Bivalirudin?"
- "Find drugs with a half-life between 12 and 24 hours"
- "What drugs are carried by albumin?"
- "Find drugs transported by P-glycoprotein"
- "What salt forms are available for leuprolide?"

**Note**: Use chemical/generic names (acetylsalicylic acid, ibuprofen, acetaminophen) rather than brand names (Aspirin, Advil, Tylenol) for best results.

## License

MIT
