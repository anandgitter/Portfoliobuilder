import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface FormData {
  fullName: string;
  about: string;
  skills: string;
  projects: string;
  linkedin: string;
  github: string;
  twitter: string;
  website: string;
}

export default function PortfolioGenerator() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    about: "",
    skills: "",
    projects: "",
    linkedin: "",
    github: "",
    twitter: "",
    website: "",
  });

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generatePortfolioHTML = (data: FormData) => {
    const skillsArray = data.skills ? data.skills.split(',').map(skill => skill.trim()).filter(skill => skill) : [];
    const projectsArray = data.projects ? data.projects.split('\n').map(project => project.trim()).filter(project => project) : [];
    
    return `
      <div class="max-w-4xl mx-auto">
        <!-- Header Section -->
        <header class="text-center mb-12 pb-8 border-b-2 border-blue-200">
          <h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">${data.fullName || 'Your Name'}</h1>
          <div class="flex justify-center space-x-6 mb-6">
            ${data.linkedin ? `<a href="${data.linkedin}" class="text-blue-600 hover:text-blue-800 transition-colors"><i class="fab fa-linkedin text-2xl"></i></a>` : ''}
            ${data.github ? `<a href="${data.github}" class="text-gray-700 hover:text-gray-900 transition-colors"><i class="fab fa-github text-2xl"></i></a>` : ''}
            ${data.twitter ? `<a href="${data.twitter}" class="text-blue-500 hover:text-blue-700 transition-colors"><i class="fab fa-twitter text-2xl"></i></a>` : ''}
            ${data.website ? `<a href="${data.website}" class="text-green-600 hover:text-green-800 transition-colors"><i class="fas fa-globe text-2xl"></i></a>` : ''}
          </div>
        </header>

        <!-- About Section -->
        ${data.about ? `
        <section class="mb-12">
          <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center">
            <i class="fas fa-user-circle mr-3 text-blue-600"></i>About Me
          </h2>
          <div class="bg-gray-50 rounded-lg p-6">
            <p class="text-gray-700 leading-relaxed">${data.about}</p>
          </div>
        </section>
        ` : ''}

        <!-- Skills Section -->
        ${skillsArray.length > 0 ? `
        <section class="mb-12">
          <h2 class="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <i class="fas fa-code mr-3 text-blue-600"></i>Skills
          </h2>
          <div class="flex flex-wrap gap-3">
            ${skillsArray.map(skill => `
              <span class="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">${skill}</span>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Projects Section -->
        ${projectsArray.length > 0 ? `
        <section class="mb-12">
          <h2 class="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <i class="fas fa-project-diagram mr-3 text-blue-600"></i>Projects
          </h2>
          <div class="space-y-4">
            ${projectsArray.map(project => `
              <div class="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 class="text-lg font-semibold text-gray-900 mb-2">${project}</h3>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}
      </div>
    `;
  };

  const generateStandaloneHTML = (data: FormData) => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.fullName || 'Portfolio'} - Professional Portfolio</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
    </style>
</head>
<body class="bg-gray-50 min-h-screen py-12 px-4">
    ${generatePortfolioHTML(data)}
</body>
</html>`;
  };

  const downloadPortfolio = () => {
    // Validate required fields
    if (!formData.fullName || !formData.about || !formData.skills || !formData.projects) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in all required fields (marked with *)",
        variant: "destructive",
      });
      return;
    }

    const htmlContent = generateStandaloneHTML(formData);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.fullName.replace(/\s+/g, '-').toLowerCase()}-portfolio.html` || 'portfolio.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Portfolio Downloaded!",
      description: "Your portfolio has been downloaded successfully.",
    });
  };

  const renderPreview = () => {
    if (!formData.fullName && !formData.about && !formData.skills && !formData.projects) {
      return (
        <div className="text-center py-12 text-gray-500">
          <i className="fas fa-magic text-4xl mb-4 text-gray-300"></i>
          <p className="text-lg font-medium mb-2">Start filling the form</p>
          <p className="text-sm">Your portfolio will appear here as you type</p>
        </div>
      );
    }

    return (
      <div 
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: generatePortfolioHTML(formData) }}
      />
    );
  };

  return (
    <div className="font-inter bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-user-tie text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Portfolio Generator</h1>
                <p className="text-sm text-gray-500">Create your professional portfolio in minutes</p>
              </div>
            </div>
            <Button 
              onClick={downloadPortfolio}
              className="bg-accent hover:bg-emerald-600 text-white font-medium"
            >
              <i className="fas fa-download mr-2"></i>
              Download HTML
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Build Your Portfolio</h2>
                <p className="text-gray-600">Fill out the form below and watch your portfolio come to life in real-time.</p>
              </div>

              <div className="space-y-6">
                {/* Full Name */}
                <div>
                  <Label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                    <i className="fas fa-user mr-2 text-primary"></i>Full Name *
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="e.g. John Doe"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                  />
                </div>

                {/* About Section */}
                <div>
                  <Label htmlFor="about" className="block text-sm font-medium text-gray-700 mb-2">
                    <i className="fas fa-info-circle mr-2 text-primary"></i>About Section *
                  </Label>
                  <Textarea
                    id="about"
                    rows={4}
                    placeholder="Tell us about yourself, your background, and what drives you..."
                    value={formData.about}
                    onChange={(e) => handleInputChange('about', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150 resize-none"
                  />
                </div>

                {/* Skills */}
                <div>
                  <Label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                    <i className="fas fa-code mr-2 text-primary"></i>Skills (comma separated) *
                  </Label>
                  <Input
                    id="skills"
                    type="text"
                    placeholder="e.g. JavaScript, React, Node.js, Python, UI/UX Design"
                    value={formData.skills}
                    onChange={(e) => handleInputChange('skills', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                  />
                </div>

                {/* Projects */}
                <div>
                  <Label htmlFor="projects" className="block text-sm font-medium text-gray-700 mb-2">
                    <i className="fas fa-project-diagram mr-2 text-primary"></i>Projects (one per line) *
                  </Label>
                  <Textarea
                    id="projects"
                    rows={5}
                    placeholder="E-commerce Website - Built with React and Node.js&#10;Mobile Banking App - Cross-platform solution&#10;Data Visualization Dashboard - Interactive charts"
                    value={formData.projects}
                    onChange={(e) => handleInputChange('projects', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150 resize-none"
                  />
                </div>

                {/* Social Links */}
                <div className="space-y-4">
                  <Label className="block text-sm font-medium text-gray-700">
                    <i className="fas fa-share-alt mr-2 text-primary"></i>Social Links
                  </Label>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="linkedin" className="block text-xs font-medium text-gray-600 mb-1">LinkedIn</Label>
                      <Input
                        id="linkedin"
                        type="url"
                        placeholder="https://linkedin.com/in/username"
                        value={formData.linkedin}
                        onChange={(e) => handleInputChange('linkedin', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                      />
                    </div>
                    <div>
                      <Label htmlFor="github" className="block text-xs font-medium text-gray-600 mb-1">GitHub</Label>
                      <Input
                        id="github"
                        type="url"
                        placeholder="https://github.com/username"
                        value={formData.github}
                        onChange={(e) => handleInputChange('github', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                      />
                    </div>
                    <div>
                      <Label htmlFor="twitter" className="block text-xs font-medium text-gray-600 mb-1">Twitter</Label>
                      <Input
                        id="twitter"
                        type="url"
                        placeholder="https://twitter.com/username"
                        value={formData.twitter}
                        onChange={(e) => handleInputChange('twitter', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                      />
                    </div>
                    <div>
                      <Label htmlFor="website" className="block text-xs font-medium text-gray-600 mb-1">Personal Website</Label>
                      <Input
                        id="website"
                        type="url"
                        placeholder="https://yourwebsite.com"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  <i className="fas fa-lightbulb mr-2"></i>
                  <strong>Tip:</strong> Your portfolio updates in real-time as you type. Preview it on the right and download when ready!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Preview Section */}
          <Card className="bg-white shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="fas fa-eye mr-2 text-primary"></i>
                Live Preview
              </h3>
            </div>
            
            <CardContent className="p-6">
              {renderPreview()}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-600">&copy; 2024 Portfolio Generator. Built with ❤️ for professionals everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
