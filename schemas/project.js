export default {
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Project Title',
      type: 'string',
      validation: Rule => Rule.required()
    },
    {
      name: 'sortOrder',
      title: 'Sort Order',
      type: 'number',
      description: 'Lower numbers appear first (e.g., 1, 2, 3...)',
      validation: Rule => Rule.required().min(0)
    },
    {
      name: 'location',
      title: 'Location',
      type: 'string',
      validation: Rule => Rule.required()
    },
    {
      name: 'year',
      title: 'Year',
      type: 'number',
      validation: Rule => Rule.required().min(1900).max(new Date().getFullYear())
    },
    {
      name: 'heroImage',
      title: 'Hero Image (for List View)',
      type: 'image',
      description: 'Select the main landscape image for full-screen list view',
      options: {
        hotspot: true,
        accept: 'image/*'
      },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description: 'Important for accessibility and SEO'
        }
      ]
    },
    {
      name: 'frontPageImages',
      title: 'Front Page Images',
      type: 'array',
      description: 'Images that will appear on the pinboard grid layout',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
            accept: 'image/*'
          },
          fields: [
            {
              name: 'caption',
              title: 'Caption',
              type: 'string'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description: 'Important for accessibility and SEO'
            }
          ]
        }
      ],
      options: {
        layout: 'grid'
      },
      validation: Rule => Rule.required().min(1).error('At least one front page image is required')
    },
    {
      name: 'allProjectImages',
      title: 'All Project Images',
      type: 'array',
      description: 'Complete collection of project images for the index/archive view',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
            accept: 'image/*'
          },
          fields: [
            {
              name: 'caption',
              title: 'Caption',
              type: 'string'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description: 'Important for accessibility and SEO'
            }
          ]
        }
      ],
      options: {
        layout: 'grid'
      },
      validation: Rule => Rule.required().min(1).error('At least one project image is required for the archive')
    },
    {
      name: 'videoFiles',
      title: 'Video Files',
      type: 'array',
      of: [
        {
          type: 'file',
          options: {
            accept: 'video/*'
          },
          fields: [
            {
              name: 'caption',
              title: 'Video Caption',
              type: 'string'
            }
          ]
        }
      ]
    },
    {
      name: 'videoUrls',
      title: 'Video URLs',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'url',
              title: 'Video URL',
              type: 'url',
              description: 'For YouTube, Vimeo, etc.'
            },
            {
              name: 'caption',
              title: 'Video Caption',
              type: 'string'
            }
          ]
        }
      ]
    },
    {
      name: 'projectDescription',
      title: 'Project Description',
      type: 'text',
      rows: 4,
      validation: Rule => Rule.required()
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: Rule => Rule.required()
    }
  ],
  orderings: [
    {
      title: 'Manual Sort Order',
      name: 'sortOrderAsc',
      by: [
        {field: 'sortOrder', direction: 'asc'}
      ]
    },
    {
      title: 'Newest First',
      name: 'createdDesc',
      by: [
        {field: '_createdAt', direction: 'desc'}
      ]
    },
    {
      title: 'Year (Newest First)',
      name: 'yearDesc',
      by: [
        {field: 'year', direction: 'desc'}
      ]
    }
  ],
  preview: {
    select: {
      title: 'title',
      location: 'location',
      year: 'year',
      sortOrder: 'sortOrder',
      media: 'heroImage' // Show hero image in preview, fallback to first regular image
    },
    prepare(selection) {
      const {title, location, year, sortOrder, media} = selection
      return {
        title: title,
        subtitle: `#${sortOrder} • ${location} • ${year}`,
        media: media
      }
    }
  }
}