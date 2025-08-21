"use client"

import React, { useState, useEffect, useRef } from 'react';
import Header from './Header';
import DraggablePinboard from './DraggablePinboard';
import ListView from './ListView';
import ArchivePage from './ArchivePage';
import StudioWrapper from './StudioWrapper';
import ArchiveOverlay from './ArchiveOverlay';
import ProjectOverview from './ProjectOverview';
import { client } from '../lib/sanity';

const WorkPage = () => {
  const [currentView, setCurrentView] = useState('grid');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [hoveredProject, setHoveredProject] = useState(null);
  const [headerVisible, setHeaderVisible] = useState(false);
  
  // Store scroll position
  const scrollPositionRef = useRef(0);
  
  // Shared state for projects
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  
  // State for project overview
  const [projectOverviewOpen, setProjectOverviewOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Fetch projects once for the entire app
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const query = `
          *[_type == "project"] | order(sortOrder asc) {
            _id,
            title,
            location,
            year,
            sortOrder,
            projectDescription,
            heroImage {
              _id,
              asset-> {
                _id,
                url
              },
              alt
            },
            frontPageImages[] {
              _id,
              asset-> {
                _id,
                url
              },
              _upload,
              caption,
              alt
            },
            allProjectImages[] {
              _id,
              asset-> {
                _id,
                url
              },
              _upload,
              caption,
              alt
            },
            "images": frontPageImages,
            videoFiles[] {
              _id,
              asset-> {
                _id,
                url
              },
              caption
            },
            videoUrls[] {
              url,
              caption
            },
            slug
          }
        `;
        
        const result = await client.fetch(query);
        console.log('✅ Single fetch - Projects loaded for entire app:', result.length, 'projects');
        setProjects(result);
      } catch (error) {
        console.error('❌ Error fetching projects:', error);
      } finally {
        setProjectsLoading(false);
      }
    };
    
    fetchProjects();
  }, []);

  // Show header after 2 seconds instead of on scroll
  useEffect(() => {
    // Only set up timer after projects are loaded
    if (projectsLoading) {
      return;
    }
    
    // Set a timer to show header after 2 seconds
    const timer = setTimeout(() => {
      setHeaderVisible(true);
    }, 2000); // 2 seconds delay
    
    return () => {
      clearTimeout(timer);
    };
  }, [projectsLoading]); // Run once when projects finish loading

  const handleViewChange = (view) => {
    console.log('handleViewChange called with:', view);
    
    // Save scroll position before changing views
    const pinboardContainer = document.querySelector('.pinboard-main-container');
    if (pinboardContainer) {
      scrollPositionRef.current = pinboardContainer.scrollTop;
    }
    
    if (view === 'index') {
      console.log('Setting archive open to true');
      setArchiveOpen(true);
    } else if (view === 'studio') {
      console.log('Opening studio overlay - setting studioOpen to true');
      setStudioOpen(true);
      // Don't close archive - just let it fade out with CSS
      // Don't change currentView when opening studio
    } else {
      console.log('Setting current view to:', view);
      setCurrentView(view);
      setArchiveOpen(false);
      setStudioOpen(false);
    }
  };

  const handleOpenProjectOverview = (project) => {
    // Close archive first
    setArchiveOpen(false);
    // Add project number if not present
    const projectWithNumber = {
      ...project,
      projectNumber: project.projectNumber || (10 + (projects.indexOf(project) + project._id.length) * 7) % 90
    };
    setSelectedProject(projectWithNumber);
    setProjectOverviewOpen(true);
  };

  const handleCloseProjectOverview = () => {
    setProjectOverviewOpen(false);
    setTimeout(() => {
      setSelectedProject(null);
    }, 300);
  };

  const handleStudioClose = () => {
    setStudioOpen(false);
    // Don't change currentView, just close the overlay
    // Delay restoring scroll position to allow fade animations to complete
    setTimeout(() => {
      const pinboardContainer = document.querySelector('.pinboard-main-container');
      if (pinboardContainer && scrollPositionRef.current) {
        pinboardContainer.scrollTop = scrollPositionRef.current;
      }
    }, 550); // Wait for full animation sequence (0.3s fade out + 0.25s grid fade in)
  };

  useEffect(() => {
    // Add/remove studio-open class
    if (studioOpen) {
      console.log('Adding studio-open class to body');
      document.body.classList.add('studio-open');
    } else {
      console.log('Removing studio-open class from body');
      document.body.classList.remove('studio-open');
    }
    
    // Add/remove list-view class for styling
    if (currentView === 'list') {
      document.body.classList.add('list-view-open');
    } else {
      document.body.classList.remove('list-view-open');
    }
    
    // Cleanup on unmount
    return () => {
      document.body.classList.remove('studio-open');
      document.body.classList.remove('list-view-open');
    };
  }, [currentView, studioOpen]);

  return (
    <>
      <Header 
        currentView={studioOpen ? 'studio' : currentView} 
        onViewChange={handleViewChange}
        galleryOpen={galleryOpen}
        archiveOpen={archiveOpen}
        headerVisible={headerVisible}
      />
      
      {/* Grid View - Keep mounted when studio is open for transition */}
      {(currentView === 'grid' || (currentView === 'grid' && studioOpen)) && (
        <DraggablePinboard 
          projects={projects}
          projectsLoading={projectsLoading}
          onGalleryStateChange={setGalleryOpen}
          archiveOpen={archiveOpen}
          onCloseArchive={() => setArchiveOpen(false)}
          onHoverProject={setHoveredProject}
          headerVisible={headerVisible}
          studioOpen={studioOpen}
        />
      )}
      
      {/* List View */}
      {currentView === 'list' && (
        <ListView 
          projects={projects}
          projectsLoading={projectsLoading}
        />
      )}
      
      {/* Index View - Keep mounted when studio opens for proper transition */}
      {currentView === 'index' && (
        <ArchivePage 
          projects={projects}
          projectsLoading={projectsLoading}
          onGalleryStateChange={setGalleryOpen}
        />
      )}
      
      {/* Studio overlay - always rendered but hidden/shown with CSS */}
      <StudioWrapper 
        isOpen={studioOpen} 
        onClose={handleStudioClose} 
      />
      
      <ArchiveOverlay 
        isOpen={archiveOpen} 
        onClose={() => setArchiveOpen(false)}
        projects={projects}
        projectsLoading={projectsLoading}
        onOpenProjectOverview={handleOpenProjectOverview}
      />
      
      {/* Project Overview - shared component */}
      {projectOverviewOpen && (
        <ProjectOverview 
          project={selectedProject}
          isOpen={projectOverviewOpen}
          onClose={handleCloseProjectOverview}
          onNextProject={() => {}} // You might want to implement navigation
          onPrevProject={() => {}} // You might want to implement navigation
        />
      )}
    </>
  );
};

export default WorkPage;