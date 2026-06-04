import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  ExternalLink,
  PlusCircle, 
  Sparkles,
  ChevronRight,
  Copy,
  Check
} from "lucide-react";
import { EmailTask, TaskStatus, TaskPriority } from "../types";

interface TaskBoardProps {
  tasks: EmailTask[];
  onSelectTaskToEdit: (task: EmailTask) => void;
  onUpdateTask: (task: EmailTask) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
}

export default function TaskBoard({
  tasks,
  onSelectTaskToEdit,
  onUpdateTask,
  onDeleteTask,
  onAddTask
}: TaskBoardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "All">("All");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    tasks.length > 0 ? tasks[0].id : null
  );
  const [copied, setCopied] = useState(false);

  // Filter tasks based on Search Term & Status Dropdown Filter
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.originalText.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const selectedTask = tasks.find(t => t.id === selectedTaskId) || filteredTasks[0] || tasks[0] || null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadgeColor = (status: TaskStatus) => {
    switch (status) {
      case "Ready to Send":
        return "bg-green-100 text-green-800 border-green-200";
      case "In Review":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Spelling Fixed":
        return "bg-blue-100 text-blue-800 border-slate-200";
      case "Draft":
      default:
        return "bg-slate-200 text-slate-700 border-slate-300";
    }
  };

  const getPriorityBadgeColor = (priority: TaskPriority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-700 border-red-200";
      case "Medium":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Low":
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  // Optimization simulation score derived from corrections count
  const calculateOptimizedScore = (task: EmailTask) => {
    if (task.status === "Ready to Send") return 100;
    if (task.status === "Spelling Fixed") return 90;
    const count = task.correctionsCount || 0;
    if (count === 0 && task.correctedText) return 100;
    const baseScore = 95 - count * 4;
    return Math.max(40, Math.min(100, baseScore));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-100 dark:bg-slate-900" id="taskboard-container">
      {/* FILTER PANEL - Row top */}
      <div className="w-full bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-3.5 px-6 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div className="flex-1 w-full max-w-md flex items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-sm">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search tasks by title, recipient, or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none focus:ring-0 text-xs w-full text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 font-sans"
            id="taskboard-search-input"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto self-start md:self-auto">
          <div className="relative flex-1 md:flex-initial">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskStatus | "All")}
              className="appearance-none w-full md:w-56 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-1.5 pr-10 rounded-sm text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 font-sans cursor-pointer"
              id="taskboard-status-select"
            >
              <option value="All">Status: All Progressions</option>
              <option value="Draft">Status: Drafts</option>
              <option value="In Review">Status: In Review</option>
              <option value="Spelling Fixed">Status: Spelling Fixed</option>
              <option value="Ready to Send">Status: Ready to Send</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 dark:text-slate-400">
              <Filter className="w-3.5 h-3.5" />
            </div>
          </div>
          
          <button
            onClick={onAddTask}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-sm text-xs font-bold tracking-tight shadow-sm cursor-pointer transition-colors flex items-center gap-1.5"
            id="taskboard-new-task-btn"
          >
            <PlusCircle className="h-4 w-4" />
            New Audit
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[500px]">
        {/* LEFT COLUMN: Queue of Email Audits */}
        <div className="w-full md:w-[380px] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full overflow-hidden">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
              Audit Queue ({filteredTasks.length})
            </span>
            {searchTerm || statusFilter !== "All" ? (
              <button 
                onClick={() => { setSearchTerm(""); setStatusFilter("All"); }}
                className="text-[10px] font-bold text-blue-600 dark:text-blue-450 uppercase hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            ) : null}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/40 custom-scrollbar">
            {filteredTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-semibold">No active tasks found</p>
                <p className="text-[11px] mt-0.5 text-slate-500">Try adjusting your search query or dropdown filter selection</p>
              </div>
            ) : (
              filteredTasks.map((task) => {
                const isSelected = selectedTask && selectedTask.id === task.id;
                const score = calculateOptimizedScore(task);
                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`p-4 transition-all duration-150 cursor-pointer text-left relative ${
                      isSelected 
                        ? "bg-blue-50/50 dark:bg-blue-955/10 border-l-4 border-l-blue-600" 
                        : "hover:bg-slate-50 dark:hover:bg-slate-900 border-l-4 border-l-transparent"
                    }`}
                    id={`task-item-${task.id}`}
                  >
                    <div className="flex justify-between items-start gap-1 mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500">
                        #{task.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeColor(task.status)} uppercase`}>
                        {task.status}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 mb-1 tracking-tight">
                      {task.title || "Untitled Draft"}
                    </div>
                    
                    <div className="text-[11px] text-slate-500 dark:text-slate-450 line-clamp-1 italic font-sans mb-2">
                      "{task.originalText}"
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100/55 dark:border-slate-800/40">
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 capitalize">
                        Tone: {task.targetTone}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getPriorityBadgeColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                          {score}% optimal
                        </span>
                      </div>
                    </div>

                    {/* Simulating Progression Progress Bar */}
                    <div className="mt-2.5 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          score === 100 ? "bg-green-500" : score > 75 ? "bg-blue-500" : "bg-amber-500"
                        }`}
                        style={{ width: `${score}%` }} 
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Inspector Details Panel */}
        <div className="flex-1 bg-slate-50 dark:bg-slate-900 p-6 overflow-y-auto flex flex-col justify-between">
          {selectedTask ? (
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full rounded-sm min-h-[440px]" id="inspector-card">
              {/* Card top banner */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/40">
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
                  Analysis Inspector
                </div>
              </div>

              {/* Inspector Content */}
              <div className="flex-1 p-6 md:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-sm tracking-wide uppercase font-mono">
                        SCORE: {calculateOptimizedScore(selectedTask)}/100
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                        ID: #{selectedTask.id.slice(0, 8).toUpperCase()}
                      </span>
                    </div>
                    <h2 className="text-base md:text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight">
                      {selectedTask.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      Recipient ID: <span className="text-slate-600 dark:text-slate-300 font-semibold">{selectedTask.recipient || "Unspecified"}</span>
                    </p>
                  </div>

                  {/* Task Actions (Priority choice and status selectors) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status inline selector */}
                    <div className="space-y-0.5 text-left">
                      <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase font-mono">Status Action</span>
                      <select
                        value={selectedTask.status}
                        onChange={(e) => {
                          onUpdateTask({
                            ...selectedTask,
                            status: e.target.value as TaskStatus,
                            lastModified: new Date().toISOString()
                          });
                        }}
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs py-1 px-2.5 rounded-sm text-slate-705 dark:text-slate-200 font-semibold outline-none cursor-pointer"
                      >
                        <option value="Draft">Draft</option>
                        <option value="In Review">In Review</option>
                        <option value="Spelling Fixed">Spelling Fixed</option>
                        <option value="Ready to Send">Ready to Send</option>
                      </select>
                    </div>

                    {/* Priority select */}
                    <div className="space-y-0.5 text-left">
                      <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase font-mono">Priority</span>
                      <select
                        value={selectedTask.priority}
                        onChange={(e) => {
                          onUpdateTask({
                            ...selectedTask,
                            priority: e.target.value as TaskPriority,
                            lastModified: new Date().toISOString()
                          });
                        }}
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs py-1 px-2.5 rounded-sm text-slate-705 dark:text-slate-200 font-semibold outline-none cursor-pointer"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Email visual comparative box */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {/* Raw Email Snippet */}
                  <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-sm text-left">
                    <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-2">
                      Original Submitted Copy
                    </span>
                    <p className="whitespace-pre-line text-xs text-slate-600 dark:text-slate-400 font-mono leading-relaxed max-h-[180px] overflow-y-auto">
                      {selectedTask.originalText}
                    </p>
                  </div>

                  {/* Perfected output snippet */}
                  <div className="bg-blue-50/20 dark:bg-blue-955/5 border border-blue-100 dark:border-blue-900/30 p-4 rounded-sm text-left relative group">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[9px] font-bold text-blue-600 dark:text-blue-450 uppercase tracking-wider font-mono">
                        Refined Content
                      </span>
                      {selectedTask.correctedText && (
                        <button
                          onClick={() => handleCopy(selectedTask.correctedText || "")}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition cursor-pointer"
                          title="Copy refined drafts"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-green-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <p className="whitespace-pre-line text-xs text-slate-800 dark:text-slate-300 leading-relaxed font-sans max-h-[180px] overflow-y-auto">
                      {selectedTask.correctedText || "No optimized alternative is available yet. Load this task and run the 'Correct Grammar & Format' process in the email workspace."}
                    </p>
                  </div>
                </div>

                {/* Bottom Inspector diagnostic message banner */}
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-sm text-left flex items-start gap-3">
                  <Clock className="h-4.5 w-4.5 text-slate-400 dark:text-slate-550 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 font-sans">
                      Optimization Details
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                      This task was updated on <span className="font-semibold text-slate-700 dark:text-slate-300">{new Date(selectedTask.lastModified).toLocaleString()}</span> with tone preference set to <span className="font-bold underline text-slate-700 dark:text-slate-300">{selectedTask.targetTone}</span>. Complete corrections score estimated at {selectedTask.correctionsCount || 0} items modified.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom bar of cards under design */}
              <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3 bg-white dark:bg-slate-950 shrink-0">
                <button
                  onClick={() => onDeleteTask(selectedTask.id)}
                  className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 hover:text-red-700 text-xs font-bold rounded-sm border border-transparent hover:border-red-200 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-4 w-4" />
                  Discard Audit
                </button>
                <button
                  onClick={() => onSelectTaskToEdit(selectedTask)}
                  className="px-6 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold rounded-sm shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Edit3 className="h-4 w-4" />
                  Load into Proofreader
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full rounded-sm p-12 text-center justify-center items-center">
              <AlertCircle className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4 animate-bounce" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-tight">No Task Selected</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                To run deep visual inspections, choose an item from the queue list on the left side menu.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
