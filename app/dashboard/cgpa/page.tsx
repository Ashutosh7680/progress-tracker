'use client';

import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CGPACalculatorPage() {
  const [courses, setCourses] = useState<Array<{ grade: number; credits: number }>>([
    { grade: 4, credits: 3 },
    { grade: 3.7, credits: 4 },
  ]);

  const addCourse = () => {
    setCourses([...courses, { grade: 4, credits: 3 }]);
  };

  const removeCourse = (idx: number) => {
    setCourses(courses.filter((_, i) => i !== idx));
  };

  const updateCourse = (idx: number, field: 'grade' | 'credits', value: number) => {
    const updated = [...courses];
    updated[idx][field] = value;
    setCourses(updated);
  };

  const calculateCGPA = () => {
    if (courses.length === 0) return 0;
    const totalPoints = courses.reduce((sum, c) => sum + c.grade * c.credits, 0);
    const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
  };

  const cgpa = calculateCGPA();

  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center gap-2 mb-6">
        <Calculator className="w-6 h-6 text-yellow-400" />
        <h1 className="text-2xl font-bold text-white">CGPA Calculator</h1>
      </div>

      {/* CGPA Display */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-lg p-6 mb-6">
        <div className="text-sm text-slate-400 mb-2">Your CGPA</div>
        <div className="text-4xl font-bold text-white">{cgpa}</div>
        <div className="text-xs text-slate-500 mt-2">
          Based on {courses.length} course{courses.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Courses */}
      <div className="space-y-4 mb-6">
        <h2 className="text-sm font-semibold text-slate-300">Courses</h2>
        {courses.map((course, idx) => (
          <div
            key={idx}
            className="bg-slate-800/50 border border-slate-700 rounded-lg p-4"
          >
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Grade (GPA)</label>
                <Input
                  type="number"
                  min="0"
                  max="4"
                  step="0.1"
                  value={course.grade}
                  onChange={(e) =>
                    updateCourse(idx, 'grade', parseFloat(e.target.value) || 0)
                  }
                  className="bg-slate-900 border-slate-600 text-white text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Credits</label>
                <Input
                  type="number"
                  min="1"
                  max="6"
                  value={course.credits}
                  onChange={(e) =>
                    updateCourse(idx, 'credits', parseInt(e.target.value) || 1)
                  }
                  className="bg-slate-900 border-slate-600 text-white text-sm"
                />
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => removeCourse(idx)}
              className="w-full text-xs"
            >
              Remove Course
            </Button>
          </div>
        ))}
      </div>

      {/* Add Course Button */}
      <Button
        onClick={addCourse}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-4"
      >
        + Add Course
      </Button>

      {/* Info */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 text-xs text-slate-400">
        <p className="font-semibold text-slate-300 mb-2">How it works:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>Enter your grade (0-4.0) for each course</li>
          <li>Enter the credit hours for each course</li>
          <li>CGPA is calculated as: (Grade × Credits) / Total Credits</li>
        </ul>
      </div>
    </div>
  );
}
