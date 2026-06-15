export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
}

const DEFAULT_FOLDER_NAME = "Universal Numerology Blueprints";

/**
 * Ensures the default folder exists and returns its ID
 */
export async function getOrCreateAppFolder(token: string): Promise<string> {
  try {
    // Search for existing folder
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=name='${encodeURIComponent(
      DEFAULT_FOLDER_NAME
    )}' and mimeType='application/vnd.google-apps.folder' and trashed=false&fields=files(id)`;
    
    const searchRes = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (!searchRes.ok) {
      throw new Error(`Drive folder search failed with code ${searchRes.status}`);
    }
    
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }
    
    // Create new folder
    const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: DEFAULT_FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder",
      }),
    });
    
    if (!createRes.ok) {
      throw new Error(`Drive folder creation failed with code ${createRes.status}`);
    }
    
    const folder = await createRes.json();
    return folder.id;
  } catch (err) {
    console.error("Error in getOrCreateAppFolder:", err);
    throw err;
  }
}

/**
 * Saves a markdown blueprint to the specified folder in Google Drive.
 * Can overwrite an existing file if confirmation is provided.
 */
export async function saveBlueprintToDrive(
  token: string,
  fileName: string,
  content: string,
  folderId: string,
  targetFileId?: string
): Promise<string> {
  try {
    let fileId = targetFileId;

    if (!fileId) {
      // Create metadata first
      const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fileName.endsWith(".md") ? fileName : `${fileName}.md`,
          mimeType: "text/markdown",
          parents: [folderId],
        }),
      });

      if (!createRes.ok) {
        throw new Error(`Failed to create metadata payload. Code: ${createRes.status}`);
      }

      const fileInfo = await createRes.json();
      fileId = fileInfo.id;
    }

    // Now upload content via media update API
    const uploadRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "text/plain; charset=UTF-8",
        },
        body: content,
      }
    );

    if (!uploadRes.ok) {
      throw new Error(`Content transmission failed. Code: ${uploadRes.status}`);
    }

    return fileId as string;
  } catch (err) {
    console.error("Drive upload handler exception:", err);
    throw err;
  }
}

/**
 * Lists all generated Markdown files in the app folder
 */
export async function listBlueprintsFromDrive(
  token: string,
  folderId: string
): Promise<DriveFile[]> {
  try {
    const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}' in parents and mimeType='text/markdown' and trashed=false&fields=files(id,name,mimeType,createdTime)&orderBy=createdTime desc`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`Listing files failed with code ${res.status}`);
    }

    const data = await res.json();
    return data.files || [];
  } catch (err) {
    console.error("Error in listBlueprintsFromDrive:", err);
    throw err;
  }
}

/**
 * Download a file's content
 */
export async function downloadDriveFile(token: string, fileId: string): Promise<string> {
  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`Downloading file failed with code ${res.status}`);
    }

    return await res.text();
  } catch (err) {
    console.error("Error downloading file content:", err);
    throw err;
  }
}

/**
 * Deletes a file from Drive
 */
export async function deleteDriveFile(token: string, fileId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok && res.status !== 404) {
      // 404 is considered successfully missing
      throw new Error(`Deleting file failed with code ${res.status}`);
    }

    return true;
  } catch (err) {
    console.error("Error in deleteDriveFile:", err);
    throw err;
  }
}

import { type NumerologyAnalysis } from "../types.js";

/**
 * Generates an elegant, structured Markdown document from a NumerologyAnalysis object
 */
export function generateMarkdownReport(analysis: NumerologyAnalysis, authorName: string): string {
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  let md = `# 🔮 COSMICAL NUMEROLOGY ANALYSIS: ${analysis.name.value.toUpperCase()}

Generated dynamically on **${dateStr}** via Universal Numerology Analysis Platform.
Entity Practitioner: **${authorName}**

---

## 🌌 ENTITY BLUEPRINT OVERVIEW

* **Subject Name**: \`${analysis.name.value}\`
* **Date of Origin**: \`${analysis.date.dayEnergy ?? ''}-${analysis.date.monthEnergy ?? ''}-${analysis.date.yearEnergy ?? ''}\`
* **Active Vibrational Resonance**: \`${analysis.name.energy}\`

---

## 🧬 KEY PLANETARY RESONANCES & LIFE CHART

| Metric Name | Frequency Vibration | Core Soul Resonance |
| :--- | :---: | :--- |
| **Life Path (Birth Destiny)** | **${analysis.lifeChart.lifePath}** | ${analysis.lifeChart.lifePathMeaning} |
| **Destiny (Full Name Energy)** | **${analysis.lifeChart.destiny}** | ${analysis.lifeChart.destinyMeaning} |
| **Soul Urge (Vocal Desires)** | **${analysis.lifeChart.soulUrge}** | ${analysis.lifeChart.soulUrgeMeaning} |
| **Personality (Outer Persona)** | **${analysis.lifeChart.personality}** | ${analysis.lifeChart.personalityMeaning} |
| **Maturity (Destined Growth)** | **${analysis.lifeChart.maturity}** | ${analysis.lifeChart.maturityMeaning} |

---

## ⚡ CALCULATED ENERGY RESIDUALS

### 🛡️ Primary Name Essence: Energy ${analysis.name.energy}
* **Universal Focus**: *${analysis.name.meaning}*
${analysis.name.interpretation ? `
#### ☯️ Energetic Archetype: ${analysis.name.interpretation.archetype}
> ${analysis.name.interpretation.description}

#### 🟢 Positive Frequencies
${analysis.name.interpretation.pros.map(p => `* ${p}`).join("\n")}

#### 🔴 Obstructive Vibrations
${analysis.name.interpretation.cons.map(c => `* ${c}`).join("\n")}
` : ''}

### 🗓️ Original Temporal Vibrations (Day, Month, Year, Week)
* **Day Energy Residual**: \`Resonance ${analysis.date.dayEnergy}\` — *${analysis.date.dayMeaning}*
* **Month Energy Residual**: \`Resonance ${analysis.date.monthEnergy}\` — *${analysis.date.monthMeaning}*
* **Year Energy Residual**: \`Resonance ${analysis.date.yearEnergy}\` — *${analysis.date.yearMeaning}*
* **Week Energy Residual**: \`Resonance ${analysis.date.weekEnergy}\` — *${analysis.date.weekMeaning}*

---

${analysis.event ? `## 🛡️ ALIGNED ACTIVE EVENT BUILDER: "${analysis.event.title.toUpperCase()}"

* **Event Categorization**: \`${analysis.event.type.toUpperCase()}\`
* **Vibrational Alignment Sum**: \`Energy ${analysis.event.totalEnergy}\`
* **Dynamic Alignment Resonance**: *${analysis.event.meaning}*
* **Event Participants**:
${analysis.event.participants.map(p => `  * ${p}`).join("\n")}

---
` : ''}

## 🤖 GEMINI CELESTIAL ALIGNMENT INTERPRETATION

> ### Akashic Synthesis Layer
> ${analysis.aiInsights ? analysis.aiInsights : "*No current AI synthesis provided.*"}

---
*Created and signed securely in Google Cloud and exported directly to Google Drive via the Universal Numerology Platform.*
`;

  return md;
}

