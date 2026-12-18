import projectsData from '../../content/projects.json';
import drawingsData from '../../content/drawings.json';

// Shape of an entry in content/projects.json. Optional legacy fields (blueprint, description, …)
// are read defensively by the pages, so they are declared here to keep strict type-checking clean.
export type GalleryItem = string | { src: string };

export interface ProjectRecord {
  id: string;
  year: string;
  status?: string;
  category: string[] | string;
  subCategory?: string;
  title: string;
  buildingType?: string;
  mainpjt?: string | boolean;
  maintext?: string;
  spec?: Record<string, string | undefined>;
  gallery?: GalleryItem[];
  annotation?: string;
  /** One Vimeo link, or several. The /projects list shows ONE (random) as its video card; the project page shows all. */
  vimeo?: string | string[];
  /** Gallery file names never used as the image when this project is the home-page top showcase
   *  (they still appear in Selected Works, the archive and the project page). */
  heroExclude?: string[];
  blueprint?: string;
  description?: string;
  monograph?: string;
  location?: string;
  photo?: string;
  사진?: string;
}

export const allProjects = projectsData as ProjectRecord[];

/** Cropped floor-plan / drawing images (built by scripts/crop-drawings.py). Shown as raw
 *  "material" plates on /projects — never used as a project thumbnail. */
export interface DrawingRecord { project: string; no: number; fileNo: number; fileTitle: string; src: string; w: number; h: number; source: string; }
export const allDrawings = drawingsData as DrawingRecord[];

/** Gallery files named `Drawing …` are drawings, not photographs. */
export const isDrawingFile = (name: string): boolean => /^drawing/i.test(name.normalize('NFC').trim());

export const galleryFileName = (item: GalleryItem | undefined): string =>
  !item ? "" : typeof item === "object" ? item.src : item;

// Display helpers for project titles.
// `buildingType` values prefixed with "(임시)" are provisional placeholders kept in the data
// so they are easy to find and replace; the marker itself is never rendered in the UI.
export const cleanBuildingType = (buildingType?: string): string =>
  (buildingType || "").replace(/^\(임시\)\s*/, "").trim();

/** `${title}, ${buildingType}` — unless the building type is already evident in the title. */
export const getDisplayTitle = (proj: Pick<ProjectRecord, "title" | "buildingType">): string => {
  const type = cleanBuildingType(proj.buildingType);
  if (!type) return proj.title;
  const normTitle = proj.title.replace(/\s+/g, "");
  if (normTitle.includes(type.replace(/\s+/g, ""))) return proj.title;
  return `${proj.title}, ${type}`;
};
