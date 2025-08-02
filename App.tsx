import React, { useState, useEffect } from "react";
import { Download, User, FileText, Code, Briefcase, Link, Plus, Trash2, Palette, FileDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Project {
  id: string;
  name: string;
  description: string;
  link: string;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

interface FormData {
  name: string;
  about: string;
  skills: string[];
  projects: Project[];
  socialLinks: SocialLink[];
  profilePicture: string | null;
}

const themes = {
  modern: {
    name: "Modern Blue",
    primary: "from-blue-600 to-indigo-600",
    secondary: "from-blue-50 to-indigo-100",
    accent: "blue",
    background: "bg-gradient-to-br from-blue-50 via-white to-indigo-50",
  },
  sunset: {
    name: "Sunset Orange",
    primary: "from-orange-500 to-red-600",
    secondary: "from-orange-50 to-red-100",
    accent: "orange",
    background: "bg-gradient-to-br from-orange-50 via-white to-red-50",
  },
  forest: {
    name: "Forest Green",
    primary: "from-green-600 to-emerald-600",
    secondary: "from-green-50 to-emerald-100",
    accent: "green",
    background: "bg-gradient-to-br from-green-50 via-white to-emerald-50",
  },
};

const templates = {
  professional: {
    name: "Professional",
    layout: "side-by-side",
    style: "minimal",
  },
  creative: {
    name: "Creative",
    layout: "top-bottom",
    style: "glassmorphic",
  },
  modern: {
    name: "Modern Card",
    layout: "centered",
    style: "neumorphic",
  },
};

const skillSuggestions = [
  "JavaScript", "TypeScript", "Python", "React", "Vue.js", "Angular", "Node.js", "Express",
  "Next.js", "Svelte", "PHP", "Laravel", "Django", "Flask", "Ruby", "Rails", "Java", "Spring",
  "C#", ".NET", "Go", "Rust", "Swift", "Kotlin", "Flutter", "React Native", "HTML", "CSS",
  "Sass", "Tailwind CSS", "Bootstrap", "Figma", "Adobe XD", "Photoshop", "UI/UX Design",
  "GraphQL", "REST API", "MongoDB", "PostgreSQL", "MySQL", "Redis", "Docker", "Kubernetes",
  "AWS", "Azure", "GCP", "Git", "GitHub", "GitLab", "CI/CD", "Jest", "Cypress", "Selenium",
  "Machine Learning", "Data Science", "TensorFlow", "PyTorch", "Pandas", "NumPy"
];

function PortfolioApp() {
  const [formData, setFormData] = useState<FormData>(() => {
    const saved = localStorage.getItem('portfolioFormData');
    return saved ? JSON.parse(saved) : {
      name: "",
      about: "",
      skills: [],
      projects: [],
      socialLinks: [],
      profilePicture: null,
    };
  });

  const [selectedTheme, setSelectedTheme] = useState<keyof typeof themes>(() => {
    return localStorage.getItem('portfolioTheme') as keyof typeof themes || "modern";
  });
  const [selectedTemplate, setSelectedTemplate] = useState<keyof typeof templates>(() => {
    return localStorage.getItem('portfolioTemplate') as keyof typeof templates || "professional";
  });
  const [skillInput, setSkillInput] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [filteredSkills, setFilteredSkills] = useState<string[]>([]);
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);

  // Load portfolio from URL on mount (for shareable links)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const portfolioData = urlParams.get('portfolio');
    if (portfolioData) {
      try {
        const decoded = JSON.parse(atob(portfolioData));
        setFormData(decoded);
        // Update URL to remove the parameter after loading
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        console.error('Failed to load portfolio from URL:', error);
      }
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('portfolioFormData', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem('portfolioTheme', selectedTheme);
  }, [selectedTheme]);

  useEffect(() => {
    localStorage.setItem('portfolioTemplate', selectedTemplate);
  }, [selectedTemplate]);

  // Filter skill suggestions
  useEffect(() => {
    if (skillInput.trim()) {
      const filtered = skillSuggestions.filter(skill => 
        skill.toLowerCase().includes(skillInput.toLowerCase()) &&
        !formData.skills.includes(skill)
      );
      setFilteredSkills(filtered.slice(0, 5));
      setShowSkillSuggestions(filtered.length > 0);
    } else {
      setShowSkillSuggestions(false);
    }
  }, [skillInput, formData.skills]);

  const handleChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        handleChange('profilePicture', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addSkill = (skill: string) => {
    if (skill.trim() && !formData.skills.includes(skill.trim())) {
      handleChange('skills', [...formData.skills, skill.trim()]);
      setSkillInput("");
      setShowSkillSuggestions(false);
    }
  };

  const selectSkillSuggestion = (skill: string) => {
    addSkill(skill);
    setSkillInput("");
  };

  const removeSkill = (index: number) => {
    handleChange('skills', formData.skills.filter((_, i) => i !== index));
  };

  const addProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: "",
      description: "",
      link: "",
    };
    handleChange('projects', [...formData.projects, newProject]);
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    handleChange('projects', formData.projects.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const removeProject = (id: string) => {
    handleChange('projects', formData.projects.filter(p => p.id !== id));
  };

  const addSocialLink = () => {
    const newLink: SocialLink = {
      id: Date.now().toString(),
      platform: "",
      url: "",
    };
    handleChange('socialLinks', [...formData.socialLinks, newLink]);
  };

  const updateSocialLink = (id: string, field: keyof SocialLink, value: string) => {
    handleChange('socialLinks', formData.socialLinks.map(s => 
      s.id === id ? { ...s, [field]: value } : s
    ));
  };

  const removeSocialLink = (id: string) => {
    handleChange('socialLinks', formData.socialLinks.filter(s => s.id !== id));
  };

  const downloadHTML = async () => {
    setIsDownloading(true);
    const currentTheme = themes[selectedTheme];
    const currentTemplate = templates[selectedTemplate];

    // Add loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1000));

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${formData.name || 'Portfolio'} - Professional Portfolio</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { 
            font-family: 'Inter', system-ui, -apple-system, sans-serif; 
        }
    </style>
</head>
<body class="bg-gradient-to-br ${currentTheme.secondary} min-h-screen">
    <div class="container mx-auto px-4 py-12 max-w-4xl">
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden">
            <!-- Header -->
            <div class="bg-gradient-to-r ${currentTheme.primary} px-8 py-12 text-white text-center">
                <h1 class="text-4xl font-bold mb-4">${formData.name || 'Your Name'}</h1>
                ${formData.about ? `<p class="text-xl opacity-90 max-w-2xl mx-auto">${formData.about}</p>` : ''}
            </div>
            
            <div class="p-8">
                <!-- Skills Section -->
                ${formData.skills.length > 0 ? `
                <section class="mb-12">
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                        <span class="bg-${currentTheme.accent}-100 p-2 rounded-lg mr-3">💻</span>
                        Skills
                    </h2>
                    <div class="flex flex-wrap gap-3">
                        ${formData.skills.map(skill => `
                            <span class="bg-${currentTheme.accent}-50 text-${currentTheme.accent}-700 px-4 py-2 rounded-full text-sm font-medium border border-${currentTheme.accent}-200">${skill}</span>
                        `).join('')}
                    </div>
                </section>
                ` : ''}

                <!-- Projects Section -->
                ${formData.projects.length > 0 ? `
                <section class="mb-12">
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                        <span class="bg-green-100 p-2 rounded-lg mr-3">🚀</span>
                        Projects
                    </h2>
                    <div class="grid gap-6">
                        ${formData.projects.map(project => `
                            <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                                <h3 class="font-semibold text-gray-800 dark:text-white text-lg mb-2">${project.name}</h3>
                                ${project.description ? `<p class="text-gray-600 dark:text-gray-300 mb-3">${project.description}</p>` : ''}
                                ${project.link ? `<a href="${project.link}" class="text-${currentTheme.accent}-600 hover:text-${currentTheme.accent}-800 font-medium" target="_blank">View Project →</a>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </section>
                ` : ''}

                <!-- Social Links Section -->
                ${formData.socialLinks.length > 0 ? `
                <section class="mb-8">
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                        <span class="bg-purple-100 p-2 rounded-lg mr-3">🔗</span>
                        Connect With Me
                    </h2>
                    <div class="flex flex-wrap gap-4">
                        ${formData.socialLinks.map(link => `
                            <a href="${link.url}" target="_blank" 
                               class="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors border border-gray-300 dark:border-gray-600">
                                <span class="mr-2">${getPlatformEmoji(link.platform)}</span>
                                ${link.platform}
                            </a>
                        `).join('')}
                    </div>
                </section>
                ` : ''}
            </div>

            <!-- Footer -->
            <div class="bg-gray-50 dark:bg-gray-800 px-8 py-6 text-center border-t border-gray-200 dark:border-gray-700">
                <p class="text-gray-600 dark:text-gray-400 text-sm">
                    Generated with Portfolio Generator • ${new Date().getFullYear()}
                </p>
            </div>
        </div>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formData.name ? formData.name.replace(/\s+/g, '-').toLowerCase() : 'portfolio'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsDownloading(false);
  };

  const downloadPDF = async () => {
    setIsDownloading(true);
    const element = document.getElementById('portfolio-preview');
    if (!element) {
      setIsDownloading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Loading delay
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`${formData.name ? formData.name.replace(/\s+/g, '-').toLowerCase() : 'portfolio'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
    setIsDownloading(false);
  };

  const generateShareableLink = async () => {
    try {
      const portfolioData = btoa(JSON.stringify(formData));
      const url = `${window.location.origin}?portfolio=${portfolioData}`;
      await navigator.clipboard.writeText(url);
      // Simple success feedback
      const button = document.querySelector('[data-share-button]') as HTMLButtonElement;
      if (button) {
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.disabled = true;
        setTimeout(() => {
          button.textContent = originalText;
          button.disabled = false;
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to copy link:', error);
      alert('Shareable link copied to clipboard!'); // Fallback
    }
  };

  const getPlatformEmoji = (platform: string) => {
    const emojis: { [key: string]: string } = {
      linkedin: '💼',
      github: '🐙',
      twitter: '🐦',
      instagram: '📸',
      facebook: '📘',
      website: '🌐',
      email: '📧',
    };
    return emojis[platform.toLowerCase()] || '🔗';
  };

  const renderPreview = () => {
    const currentTheme = themes[selectedTheme];
    const isEmpty = !formData.name && !formData.about && formData.skills.length === 0 && formData.projects.length === 0 && formData.socialLinks.length === 0;

    const getTemplateStyles = () => {
      const currentTemplate = templates[selectedTemplate];
      switch (currentTemplate.style) {
        case 'glassmorphic':
          return 'backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border border-white/20';
        case 'neumorphic':
          return 'bg-gray-100 dark:bg-gray-800 shadow-[20px_20px_60px_#bebebe,_-20px_-20px_60px_#ffffff] dark:shadow-[20px_20px_60px_#1a1a1a,_-20px_-20px_60px_#2e2e2e]';
        default:
          return 'bg-white dark:bg-gray-900 shadow-xl';
      }
    };

    return (
      <div id="portfolio-preview" className={`${currentTheme.background} min-h-screen p-4`}>
        <div className="max-w-4xl mx-auto">
          <div className={`${getTemplateStyles()} rounded-2xl overflow-hidden`}>
            {/* Header with Profile Picture */}
            <motion.div 
              className={`bg-gradient-to-r ${currentTheme.primary} px-8 py-12 text-white ${selectedTemplate === 'professional' ? 'text-center' : selectedTemplate === 'creative' ? 'text-left' : 'text-center'}`}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className={`${selectedTemplate === 'professional' ? 'flex flex-col items-center' : selectedTemplate === 'creative' ? 'flex items-center space-x-6' : 'flex flex-col items-center'} max-w-4xl mx-auto`}>
                {formData.profilePicture && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
                    className="mb-6"
                  >
                    <img 
                      src={formData.profilePicture} 
                      alt={formData.name || 'Profile'} 
                      className={`${selectedTemplate === 'modern' ? 'w-32 h-32' : 'w-24 h-24'} rounded-full object-cover border-4 border-white/30 shadow-xl`}
                    />
                  </motion.div>
                )}
                <div className={selectedTemplate === 'creative' ? 'flex-1' : ''}>
                  <h1 className={`${selectedTemplate === 'modern' ? 'text-5xl' : 'text-4xl'} font-bold mb-4`}>
                    {formData.name || 'Your Name'}
                  </h1>
                  {formData.about && (
                    <motion.p 
                      className={`text-xl opacity-90 ${selectedTemplate === 'professional' ? 'max-w-2xl mx-auto' : selectedTemplate === 'creative' ? 'max-w-xl' : 'max-w-2xl mx-auto'}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    >
                      {formData.about}
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
            
            <div className="p-8">
              {/* Skills Section */}
              {formData.skills.length > 0 && (
                <motion.section 
                  className="mb-12"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                    <span className={`bg-${currentTheme.accent}-100 p-2 rounded-lg mr-3`}>💻</span>
                    Skills
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <AnimatePresence>
                      {formData.skills.map((skill, i) => (
                        <motion.span 
                          key={skill}
                          className={`bg-${currentTheme.accent}-50 text-${currentTheme.accent}-700 px-4 py-2 rounded-full text-sm font-medium border border-${currentTheme.accent}-200`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.section>
              )}

              {/* Projects Section */}
              {formData.projects.length > 0 && (
                <motion.section 
                  className="mb-12"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                    <span className="bg-green-100 p-2 rounded-lg mr-3">🚀</span>
                    Projects
                  </h2>
                  <div className="grid gap-6">
                    <AnimatePresence>
                      {formData.projects.map((project, i) => (
                        <motion.div 
                          key={project.id}
                          className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <h3 className="font-semibold text-gray-800 dark:text-white text-lg mb-2">
                            {project.name || `Project ${i + 1}`}
                          </h3>
                          {project.description && (
                            <p className="text-gray-600 dark:text-gray-300 mb-3">{project.description}</p>
                          )}
                          {project.link && (
                            <a 
                              href={project.link} 
                              className={`text-${currentTheme.accent}-600 hover:text-${currentTheme.accent}-800 font-medium`}
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              View Project →
                            </a>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.section>
              )}

              {/* Social Links Section */}
              {formData.socialLinks.length > 0 && (
                <motion.section 
                  className="mb-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                    <span className="bg-purple-100 p-2 rounded-lg mr-3">🔗</span>
                    Connect With Me
                  </h2>
                  <div className="flex flex-wrap gap-4">
                    <AnimatePresence>
                      {formData.socialLinks.map((link, i) => (
                        <motion.a 
                          key={link.id}
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors border border-gray-300 dark:border-gray-600"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <span className="mr-2">{getPlatformEmoji(link.platform)}</span>
                          {link.platform || link.url}
                        </motion.a>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.section>
              )}

              {/* Empty State */}
              {isEmpty && (
                <motion.div 
                  className="text-center py-12 text-gray-500 dark:text-gray-400"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold mb-2">Start Building Your Portfolio</h3>
                  <p>Fill out the form to see your portfolio come to life!</p>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 dark:bg-gray-800 px-8 py-6 text-center border-t border-gray-200 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Generated with Portfolio Generator • {new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`bg-gradient-to-r ${themes[selectedTheme].primary} p-2 rounded-lg`}>
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Portfolio Generator</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Create your professional portfolio in minutes</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <ThemeToggle />
              
              {/* Template Selector */}
              <Select value={selectedTemplate} onValueChange={(value: keyof typeof templates) => setSelectedTemplate(value)}>
                <SelectTrigger className="w-36">
                  <FileText className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(templates).map(([key, template]) => (
                    <SelectItem key={key} value={key}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Theme Selector */}
              <Select value={selectedTheme} onValueChange={(value: keyof typeof themes) => setSelectedTheme(value)}>
                <SelectTrigger className="w-40">
                  <Palette className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(themes).map(([key, theme]) => (
                    <SelectItem key={key} value={key}>
                      {theme.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Preview Mode Toggle */}
              <Select value={previewMode} onValueChange={(value: 'desktop' | 'tablet' | 'mobile') => setPreviewMode(value)}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desktop">🖥️ Desktop</SelectItem>
                  <SelectItem value="tablet">📱 Tablet</SelectItem>
                  <SelectItem value="mobile">📱 Mobile</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                onClick={generateShareableLink}
                variant="outline"
                size="sm"
                className="inline-flex items-center"
                data-share-button
              >
                <Link className="h-4 w-4 mr-2" />
                Share
              </Button>

              <Button
                onClick={downloadPDF}
                variant="outline"
                className="inline-flex items-center"
                disabled={isDownloading}
              >
                <FileDown className="h-4 w-4 mr-2" />
                {isDownloading ? 'Generating...' : 'PDF'}
              </Button>
              
              <Button
                onClick={downloadHTML}
                className={`bg-gradient-to-r ${themes[selectedTheme].primary} hover:opacity-90`}
                disabled={isDownloading}
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? 'Preparing...' : 'HTML'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <motion.div 
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Build Your Portfolio</h2>
            
            <div className="space-y-6">
              {/* Profile Picture Upload */}
              <div>
                <Label className="flex items-center text-sm font-medium mb-2">
                  <User className="h-4 w-4 mr-2 text-blue-600" />
                  Profile Picture (Optional)
                </Label>
                <div className="flex items-center space-x-4">
                  {formData.profilePicture ? (
                    <motion.div 
                      className="relative"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <img 
                        src={formData.profilePicture} 
                        alt="Profile" 
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                        onClick={() => handleChange('profilePicture', null)}
                      >
                        ×
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                      <User className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <input
                      type="file"
                      id="profile-picture"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById('profile-picture')?.click()}
                    >
                      {formData.profilePicture ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      JPG, PNG up to 5MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Name Field */}
              <div>
                <Label className="flex items-center text-sm font-medium mb-2">
                  <User className="h-4 w-4 mr-2 text-blue-600" />
                  Full Name
                </Label>
                <Input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="transition-all duration-200"
                />
              </div>

              {/* About Field */}
              <div>
                <Label className="flex items-center text-sm font-medium mb-2">
                  <FileText className="h-4 w-4 mr-2 text-blue-600" />
                  About Me
                </Label>
                <Textarea
                  rows={4}
                  placeholder="Tell us about yourself, your background, and what drives you..."
                  value={formData.about}
                  onChange={(e) => handleChange('about', e.target.value)}
                  className="transition-all duration-200 resize-none"
                />
              </div>

              {/* Skills Field with Autocomplete */}
              <div>
                <Label className="flex items-center text-sm font-medium mb-2">
                  <Code className="h-4 w-4 mr-2 text-blue-600" />
                  Skills
                </Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  <AnimatePresence>
                    {formData.skills.map((skill, index) => (
                      <motion.div
                        key={skill}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        <Badge 
                          variant="secondary" 
                          className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 transition-colors"
                          onClick={() => removeSkill(index)}
                        >
                          {skill} ×
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="relative">
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Add a skill (e.g. JavaScript, Python)..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addSkill(skillInput)}
                      className="flex-1"
                      onFocus={() => skillInput && setShowSkillSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSkillSuggestions(false), 200)}
                    />
                    <Button 
                      type="button" 
                      onClick={() => addSkill(skillInput)}
                      size="sm"
                      disabled={!skillInput.trim()}
                    >
                      Add
                    </Button>
                  </div>
                  
                  {/* Skill Suggestions Dropdown */}
                  {showSkillSuggestions && filteredSkills.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-auto"
                    >
                      {filteredSkills.map((skill, index) => (
                        <motion.button
                          key={skill}
                          type="button"
                          className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                          onClick={() => selectSkillSuggestion(skill)}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          {skill}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Start typing to see suggestions. Click skills to remove them.
                </p>
              </div>

              {/* Projects Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="flex items-center text-sm font-medium">
                    <Briefcase className="h-4 w-4 mr-2 text-blue-600" />
                    Projects
                  </Label>
                  <Button 
                    type="button" 
                    onClick={addProject}
                    size="sm"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Project
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <AnimatePresence>
                    {formData.projects.map((project, index) => (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg space-y-3"
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Project {index + 1}
                          </span>
                          <Button
                            type="button"
                            onClick={() => removeProject(project.id)}
                            size="sm"
                            variant="ghost"
                            className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <Input
                          placeholder="Project name"
                          value={project.name}
                          onChange={(e) => updateProject(project.id, 'name', e.target.value)}
                        />
                        
                        <Textarea
                          placeholder="Project description"
                          value={project.description}
                          onChange={(e) => updateProject(project.id, 'description', e.target.value)}
                          rows={2}
                        />
                        
                        <Input
                          placeholder="Project link (optional)"
                          value={project.link}
                          onChange={(e) => updateProject(project.id, 'link', e.target.value)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Social Links Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="flex items-center text-sm font-medium">
                    <Link className="h-4 w-4 mr-2 text-blue-600" />
                    Social Links
                  </Label>
                  <Button 
                    type="button" 
                    onClick={addSocialLink}
                    size="sm"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Link
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <AnimatePresence>
                    {formData.socialLinks.map((social, index) => (
                      <motion.div
                        key={social.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex gap-2"
                      >
                        <Select 
                          value={social.platform} 
                          onValueChange={(value) => updateSocialLink(social.id, 'platform', value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Platform" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="linkedin">LinkedIn</SelectItem>
                            <SelectItem value="github">GitHub</SelectItem>
                            <SelectItem value="twitter">Twitter</SelectItem>
                            <SelectItem value="instagram">Instagram</SelectItem>
                            <SelectItem value="website">Website</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        <Input
                          placeholder="URL"
                          value={social.url}
                          onChange={(e) => updateSocialLink(social.id, 'url', e.target.value)}
                          className="flex-1"
                        />
                        
                        <Button
                          type="button"
                          onClick={() => removeSocialLink(social.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start space-x-3">
                <div className="text-blue-600 dark:text-blue-400 text-lg">💡</div>
                <div>
                  <p className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-1">
                    Pro Tips for Your Portfolio:
                  </p>
                  <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Add 3-5 key skills that represent your expertise</li>
                    <li>• Include 2-3 of your best projects with links</li>
                    <li>• Use a professional profile picture for better impact</li>
                    <li>• Your portfolio updates live as you type!</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Preview Section */}
          <motion.div 
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Live Preview</h3>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>{previewMode === 'desktop' ? '🖥️' : previewMode === 'tablet' ? '📱' : '📱'}</span>
                  <span className="capitalize">{previewMode}</span>
                </div>
              </div>
            </div>
            
            <div className="h-[calc(100vh-200px)] overflow-y-auto">
              <div className={`transition-all duration-300 ${
                previewMode === 'mobile' ? 'max-w-sm mx-auto' : 
                previewMode === 'tablet' ? 'max-w-2xl mx-auto' : 
                'w-full'
              }`}>
                {renderPreview()}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <PortfolioApp />
    </ThemeProvider>
  );
}

export default App;
