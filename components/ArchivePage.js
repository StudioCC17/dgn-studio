"use client"

import React, { useState, useEffect } from 'react';
import { getProjects, urlFor } from '../lib/sanity';

const ArchivePage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredProject, setHoveredProject] = useState(null);
  
  // Gallery state
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const projectData = await getProjects();
        setProjects(projectData);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProjects();
  }, []);

  // Add/remove body class for global control
  useEffect(() => {
    if (galleryOpen) {
      document.body.classList.add('gallery-open');
    } else {
      document.body.classList.remove('gallery-open');
    }
  }, [galleryOpen]);

  // Gallery functions
  const openGallery = (project, imageIndex) => {
    const processedImages = project.images.filter(img => !img._upload && img.asset);
    if (processedImages.length === 0) return;
    
    const adjustedIndex = Math.min(imageIndex, processedImages.length - 1);
    setCurrentProject({...project, images: processedImages});
    setCurrentImageIndex(adjustedIndex);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
    setCurrentProject(null);
    setCurrentImageIndex(0);
  };

  const handleGalleryClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    if (x < width / 2) {
      prevImage();
    } else {
      nextImage();
    }
  };

  const nextImage = () => {
    if (currentProject?.images) {
      setCurrentImageIndex(prev => prev === currentProject.images.length - 1 ? 0 : prev + 1);
    }
  };

  const prevImage = () => {
    if (currentProject?.images) {
      setCurrentImageIndex(prev => prev === 0 ? currentProject.images.length - 1 : prev - 1);
    }
  };

  if (loading) {
    return <div className="site-text"></div>;
  }

  return (
    <div className="site-text">
      {/* Projects Archive - Original Layout */}
      <div className="content-area">
        {projects.length === 0 ? (
          <p className="no-projects">No projects found.</p>
        ) : (
          <div className="project-list">
            {projects.map((project) => (
              <div 
                key={project._id}
                className="project-item"
                onMouseEnter={() => setHoveredProject(project.title)}
                onMouseLeave={() => setHoveredProject(null)}
              >
                {project.images && project.images.length > 0 && (
                  <div className="thumbnail-grid">
                    {project.images.map((image, index) => {
                      if (image._upload || !image.asset) {
                        return (
                          <div key={index} className="thumbnail-placeholder">
                            Uploading...
                          </div>
                        );
                      }

                      return (
                        <div
                          key={index}
                          className="thumbnail"
                          onClick={() => openGallery(project, index)}
                          style={{ animationDelay: `${Math.random() * 0.5}s` }}
                        >
                          <img
                            src={urlFor(image).height(195).quality(90).url()}
                            alt={image.alt || `${project.title} image ${index + 1}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hover Title - Clean CSS */}
      {hoveredProject && !galleryOpen && (
        <div className={`site-text hover-title ${hoveredProject ? 'visible' : ''}`}>
          {hoveredProject}
        </div>
      )}

      {/* Gallery - Updated header layout */}
      {galleryOpen && currentProject && (
        <div className="gallery-overlay" onClick={closeGallery}>
          
          {/* Gallery Header - Clean CSS classes */}
          <div className="site-text header-item header-left">
            {currentProject.title} <em>(Read more)</em>
            {/* Show description on first slide */}
            {currentImageIndex === 0 && currentProject.projectDescription && (
              <div className="gallery-description">
                {currentProject.projectDescription}
              </div>
            )}
          </div>
          
          <div className="site-text header-item gallery-slide-number">
            {currentImageIndex + 1}
          </div>
          
          <div className="site-text header-item header-right" 
            onClick={closeGallery}
            style={{ 
              cursor: 'pointer',
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 16 16" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <line 
                x1="1" 
                y1="1" 
                x2="15" 
                y2="15" 
                stroke="black" 
                strokeWidth="1.5"
              />
              <line 
                x1="15" 
                y1="1" 
                x2="1" 
                y2="15" 
                stroke="black" 
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Navigation */}
          <button 
            onClick={(e) => { e.stopPropagation(); prevImage(); }} 
            className="gallery-nav gallery-nav-left"
          >
            
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); nextImage(); }} 
            className="gallery-nav gallery-nav-right"
          >
            
          </button>
          
          {/* Image */}
          <img 
            src={urlFor(currentProject.images[currentImageIndex]).width(1200).quality(90).url()}
            alt={currentProject.title}
            className="gallery-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default ArchivePage;