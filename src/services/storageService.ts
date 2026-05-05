import { Activity, TimeBlock, Flashcard, Course } from '../domain/types';
import { supabase } from '../lib/supabaseClient';

const BLOCKS_STORAGE_KEY = 'usm_academic_blocks';
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const storageService = {
  // Activities (Supabase)
  async getActivities(): Promise<Activity[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return [];

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', session.user.id);
      
    if (error) throw error;

    return (data || []).map(row => ({
      id: row.id,
      name: row.title,
      course: row.category,
      type: row.type,
      date: row.date,
      priority: row.priority,
      createdAt: row.created_at,
      updatedAt: row.created_at,
      completed: row.completed,
      folder_name: row.folder_name,
      file_url: row.file_url,
      completed_at: row.completed_at,
      weight: row.weight,
      repo_url: row.repo_url,
      grade: row.grade,
      time_spent_seconds: row.time_spent_seconds,
    }));
  },

  async addActivity(activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Activity> {
    const { data, error } = await supabase.from('activities').insert({
      title: activity.name,
      category: activity.course,
      type: activity.type,
      date: activity.date,
      priority: activity.priority,
      completed: activity.completed ?? false,
      folder_name: activity.folder_name || 'General',
      file_url: activity.file_url || null,
      completed_at: activity.completed_at || null,
      weight: activity.weight || 0,
      repo_url: activity.repo_url || null,
      grade: activity.grade || null,
      time_spent_seconds: activity.time_spent_seconds || 0
    }).select().single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.title,
      course: data.category,
      type: data.type,
      date: data.date,
      priority: data.priority,
      createdAt: data.created_at,
      updatedAt: data.created_at,
      completed: data.completed,
      folder_name: data.folder_name,
      file_url: data.file_url,
      completed_at: data.completed_at,
      weight: data.weight,
      repo_url: data.repo_url,
      grade: data.grade,
      time_spent_seconds: data.time_spent_seconds,
    };
  },

  async updateActivity(id: string, activityUpdate: Partial<Activity>): Promise<Activity> {
    const updatePayload: any = {};
    if (activityUpdate.name) updatePayload.title = activityUpdate.name;
    if (activityUpdate.course) updatePayload.category = activityUpdate.course;
    if (activityUpdate.type) updatePayload.type = activityUpdate.type;
    if (activityUpdate.date) updatePayload.date = activityUpdate.date;
    if (activityUpdate.priority) updatePayload.priority = activityUpdate.priority;
    if (activityUpdate.completed !== undefined) updatePayload.completed = activityUpdate.completed;
    if (activityUpdate.folder_name !== undefined) updatePayload.folder_name = activityUpdate.folder_name;
    if (activityUpdate.file_url !== undefined) updatePayload.file_url = activityUpdate.file_url;
    if (activityUpdate.completed_at !== undefined) updatePayload.completed_at = activityUpdate.completed_at;
    if (activityUpdate.weight !== undefined) updatePayload.weight = activityUpdate.weight;
    if (activityUpdate.repo_url !== undefined) updatePayload.repo_url = activityUpdate.repo_url;
    if (activityUpdate.grade !== undefined) updatePayload.grade = activityUpdate.grade;
    if (activityUpdate.time_spent_seconds !== undefined) updatePayload.time_spent_seconds = activityUpdate.time_spent_seconds;

    const { data, error } = await supabase.from('activities')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.title,
      course: data.category,
      type: data.type,
      date: data.date,
      priority: data.priority,
      createdAt: data.created_at,
      updatedAt: data.created_at,
      completed: data.completed,
      folder_name: data.folder_name,
      file_url: data.file_url,
      completed_at: data.completed_at,
      weight: data.weight,
      repo_url: data.repo_url,
      grade: data.grade,
      time_spent_seconds: data.time_spent_seconds,
    };
  },

  async deleteActivity(id: string): Promise<void> {
    const { error } = await supabase.from('activities').delete().eq('id', id);
    if (error) throw error;
  },

  async uploadDeliveryFile(file: File, folderName: string): Promise<string> {
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `${folderName}/${fileName}`;

    const { error } = await supabase.storage
      .from('Entregas')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    const { data: publicUrlData } = supabase.storage
      .from('Entregas')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  },

  // Time Blocks
  async getTimeBlocks(): Promise<TimeBlock[]> {
    await delay(300);
    const data = localStorage.getItem(BLOCKS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveTimeBlocks(blocks: TimeBlock[]): Promise<void> {
    await delay(200);
    localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(blocks));
  },

  async addTimeBlock(block: Omit<TimeBlock, 'id'>): Promise<TimeBlock> {
    const blocks = await this.getTimeBlocks();
    const newBlock: TimeBlock = {
      ...block,
      id: crypto.randomUUID(),
    };
    await this.saveTimeBlocks([...blocks, newBlock]);
    return newBlock;
  },

  async deleteTimeBlock(id: string): Promise<void> {
    const blocks = await this.getTimeBlocks();
    const filtered = blocks.filter(b => b.id !== id);
    await this.saveTimeBlocks(filtered);
  },

  // Flashcards (Supabase)
  async getFlashcards(): Promise<Flashcard[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return [];

    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('user_id', session.user.id);
      
    if (error) throw error;
    return data || [];
  },

  async addFlashcard(flashcard: Omit<Flashcard, 'id' | 'created_at'>): Promise<Flashcard> {
    const { data, error } = await supabase.from('flashcards').insert({
      folder_path: flashcard.folder_path,
      front: flashcard.front,
      back: flashcard.back
    }).select().single();

    if (error) throw error;
    return data;
  },

  async updateFlashcard(id: string, flashcardUpdate: Partial<Flashcard>): Promise<Flashcard> {
    const { data, error } = await supabase.from('flashcards')
      .update(flashcardUpdate)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteFlashcard(id: string): Promise<void> {
    const { error } = await supabase.from('flashcards').delete().eq('id', id);
    if (error) throw error;
  },

  // Courses (Supabase)
  async getCourses(): Promise<Course[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return [];

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('user_id', session.user.id);
      
    if (error) throw error;
    return data || [];
  },

  async addCourse(name: string, color?: string): Promise<Course> {
    const { data, error } = await supabase.from('courses').insert({
      name,
      color: color || 'bg-slate-800'
    }).select().single();

    if (error) throw error;
    return data;
  },

  async deleteCourse(id: string): Promise<void> {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) throw error;
  }
};
