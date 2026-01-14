import { http } from '@/plugins/http';

const actions = {
  async handleImgUpload({ commit }, imagetobeuploaded) {
    const options = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    try {
      const formData = new FormData();
      formData.append('image', imagetobeuploaded);
      const resp = await http.post('/garment/upload-image', formData, options);
      if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
        const obj = {
          message: 'Image has been uploaded',
          color: 'info',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return resp.data;
      } else {
        const obj = {
          message: 'Error uploading image',
          color: 'error',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return false;
      }
    } catch (error) {
      const obj = {
        message: 'Error: Image exceeds the maximum file size of 7 megabytes',
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
    }
  },
  async handleUserImageUpload({ commit }, imagetobeuploaded) {
    // Add initial file validation and logging
    console.log('Original file details:', {
      type: imagetobeuploaded.type,
      size: imagetobeuploaded.size,
      sizeInMB: (imagetobeuploaded.size / (1024 * 1024)).toFixed(2) + 'MB',
      name: imagetobeuploaded.name || 'unnamed',
      isBlob: imagetobeuploaded instanceof Blob,
      isFile: imagetobeuploaded instanceof File,
    });

    // Client-side size validation (7.5MB)
    const MAX_FILE_SIZE = 7.5 * 1024 * 1024; // 7.5MB in bytes
    if (imagetobeuploaded.size > MAX_FILE_SIZE) {
      const obj = {
        message: `File size (${(imagetobeuploaded.size / (1024 * 1024)).toFixed(
          2
        )}MB) exceeds the limit of 7.5MB`,
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
      return false;
    }

    // Validate file type
    if (!imagetobeuploaded.type.match(/^image\/(jpeg|png|gif)$/)) {
      const obj = {
        message: 'Only JPG, PNG, and GIF images are allowed',
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
      return false;
    }

    const queryString = window.location.search;
    const searchParams = new URLSearchParams(queryString);
    const token = searchParams.get('token');

    // Create FormData properly
    const formData = new FormData();

    // If it's already a File object, use it directly
    if (imagetobeuploaded instanceof File) {
      formData.append('image', imagetobeuploaded, imagetobeuploaded.name);
    } else if (imagetobeuploaded instanceof Blob) {
      // If it's a Blob, convert it to a File with proper name and type
      const file = new File(
        [imagetobeuploaded],
        'image.' + imagetobeuploaded.type.split('/')[1],
        {
          type: imagetobeuploaded.type,
        }
      );
      formData.append('image', file);
    } else {
      const obj = {
        message: 'Invalid image format',
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
      return false;
    }

    formData.append('token', token);

    // Log the final form data
    console.log('Uploading file:', {
      fileName: imagetobeuploaded.name || 'unnamed',
      fileType: imagetobeuploaded.type,
      fileSize: (imagetobeuploaded.size / (1024 * 1024)).toFixed(2) + 'MB',
    });

    try {
      const resp = await http.post('/garment/upload-user-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Add timeout and max size configurations
        timeout: 30000, // 30 second timeout
        maxContentLength: MAX_FILE_SIZE,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          console.log('Upload progress:', percentCompleted + '%');
        },
      });

      if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
        const obj = {
          message: 'Image uploaded successfully',
          color: 'success',
        };
        commit('snackbar/showMessage', obj, { root: true });
        return resp.data;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);

      const message =
        error.response?.data?.message ||
        'Error: Failed to upload image. Please try again.';

      const obj = {
        message,
        color: 'error',
      };
      commit('snackbar/showMessage', obj, { root: true });
      return false;
    }
  },
};

export default {
  namespaced: true,
  actions,
};
