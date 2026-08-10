export interface Course {
  id: string;
  title: string;
  description: string;
  units: CourseUnit[];
  estimatedHours: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  topicTags: string[];
}

export interface CourseUnit {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: CourseLessonMeta[];
}

export interface CourseLessonMeta {
  slug: string;
  title: string;
  description?: string;
  lectureNumber: string;
  order: number;
  estimatedMinutes: number;
  topicTags: string[];
  prerequisiteSlugs: string[];
}