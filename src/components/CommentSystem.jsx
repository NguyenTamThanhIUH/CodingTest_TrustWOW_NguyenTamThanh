import React, { useState, useRef, useEffect } from 'react';
import { createCommentApi } from '../api';
import './CommentSystem.css';

const INITIAL_COMMENTS = [
  {
    id: 'srv-1',
    text: 'Chào mọi người! Đây là một React component hiển thị bình luận rất mượt mà.',
    author: {
      name: 'Nguyễn Tâm Thành',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=A',
      role: 'Thành viên'
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
    status: 'success'
  },
  {
    id: 'srv-2',
    text: 'Bạn có thể chuyển đổi nút "Giả lập API thất bại" ở phía trên để test các trường hợp thành công hoặc lỗi.',
    author: {
      name: 'Mạnh Quỳnh Như',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=B',
      role: 'Thành viên'
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(), // 10 minutes ago
    status: 'success'
  }
];

export default function CommentSystem() {
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [inputValue, setInputValue] = useState('');
  const [shouldFailApi, setShouldFailApi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState(null);

  const isSubmittingRef = useRef(false);
  const commentsEndRef = useRef(null);

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTextChange = (e) => {
    // Character limit check (e.g. 500 chars)
    if (e.target.value.length <= 500) {
      setInputValue(e.target.value);
    }
  };

 
  const formatTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + 
        ' - ' + date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
      return 'Vừa xong';
    }
  };


  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const textToSubmit = inputValue.trim();
    

    if (!textToSubmit) {
      return;
    }


    if (isSubmittingRef.current) {
      return;
    }


    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setGlobalError(null);

  
    const tempId = `temp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newPendingComment = {
      id: tempId,
      text: textToSubmit,
      author: {
        name: 'Bạn',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=You',
        role: 'Khách'
      },
      createdAt: new Date().toISOString(),
      status: 'pending' // pending state
    };

 
    setComments(prev => [...prev, newPendingComment]);
    
    setInputValue('');
    
  
    setTimeout(scrollToBottom, 50);

    try {
     
      const serverResponse = await createCommentApi(textToSubmit, shouldFailApi);
      
    
      setComments(prev => 
        prev.map(comment => 
          comment.id === tempId 
            ? { ...serverResponse, status: 'success' } 
            : comment
        )
      );
    } catch (error) {
    
      const errorMsg = error.message || 'Lỗi hệ thống khi gửi bình luận.';
      setGlobalError(`Lỗi: ${errorMsg}`);
      
      setComments(prev => 
        prev.map(comment => 
          comment.id === tempId 
            ? { ...comment, status: 'error', errorMsg: errorMsg } 
            : comment
        )
      );
    } finally {
   
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  
  const handleRetry = async (failedCommentId, commentText) => {
    // Find the comment and ensure it exists and is indeed in error state
    const targetComment = comments.find(c => c.id === failedCommentId);
    if (!targetComment || targetComment.status !== 'error') return;

    // Put this specific comment back to pending
    setComments(prev => 
      prev.map(c => 
        c.id === failedCommentId 
          ? { ...c, status: 'pending', errorMsg: undefined } 
          : c
      )
    );
    setGlobalError(null);

    try {
      // Execute the API again
      const serverResponse = await createCommentApi(commentText, shouldFailApi);
      
      // Replace with success content
      setComments(prev => 
        prev.map(c => 
          c.id === failedCommentId 
            ? { ...serverResponse, status: 'success' } 
            : c
        )
      );
    } catch (error) {
      const errorMsg = error.message || 'Lỗi hệ thống khi gửi bình luận.';
      setGlobalError(`Lỗi thử lại: ${errorMsg}`);
      
      // Put back to error
      setComments(prev => 
        prev.map(c => 
          c.id === failedCommentId 
            ? { ...c, status: 'error', errorMsg: errorMsg } 
            : c
        )
      );
    }
  };

  // Extra UX feature: Delete a comment (especially useful for failed ones)
  const handleDeleteComment = (commentId) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  return (
    <div className="comment-system-wrapper">
      <div className="comment-container">
        
        {/* Header */}
        <header className="comment-header">
          <h1>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: '#818cf8'}}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Bình Luận Gần Đây
          </h1>
          
          {/* Mock API settings controller */}
          <div className="api-toggle-container">
            <span className="api-toggle-label">Giả lập API lỗi:</span>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={shouldFailApi}
                onChange={(e) => setShouldFailApi(e.target.checked)}
              />
              <span className="slider"></span>
            </label>
            <span className={`toggle-status-badge ${shouldFailApi ? 'fail' : 'success'}`}>
              {shouldFailApi ? 'Bật' : 'Tắt'}
            </span>
          </div>
        </header>

        {/* Global Error Banner */}
        {globalError && (
          <div className="global-error-banner">
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{globalError}</span>
            </div>
            <button className="global-error-close" onClick={() => setGlobalError(null)} aria-label="Close error banner">
              &times;
            </button>
          </div>
        )}

        {/* Comments Feed */}
        <section className="comments-list-section">
          <h2 className="section-title">
            Thảo luận
            <span className="comment-count-badge">{comments.length}</span>
          </h2>
          
          <div className="comments-list">
            {comments.length === 0 ? (
              <div className="no-comments">Chưa có bình luận nào. Hãy gửi bình luận đầu tiên!</div>
            ) : (
              comments.map((comment) => (
                <article 
                  key={comment.id} 
                  className={`comment-item status-${comment.status}`}
                  id={`comment-${comment.id}`}
                >
                  <div className="comment-avatar-wrapper">
                    <img 
                      src={comment.author.avatar} 
                      alt={`${comment.author.name}'s avatar`} 
                      className="avatar"
                    />
                  </div>
                  
                  <div className="comment-content-wrapper">
                    <div className="comment-item-header">
                      <div className="author-info">
                        <span className="author-name">{comment.author.name}</span>
                        <span className="author-role-badge">{comment.author.role}</span>
                        
                        {/* Status Badges */}
                        <div className="comment-status-container">
                          {comment.status === 'pending' && (
                            <span className="status-badge pending">
                              <span className="pulse-dot"></span>
                              Đang gửi...
                            </span>
                          )}
                          {comment.status === 'error' && (
                            <span className="status-badge error">
                              Thất bại
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <span className="comment-time">{formatTime(comment.createdAt)}</span>
                    </div>

                    <div className="comment-text">
                      {comment.text}
                    </div>

                    {/* Action Panel for Failed/Error Comments */}
                    {comment.status === 'error' && (
                      <div className="error-details">
                        <div className="error-message">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                          </svg>
                          {comment.errorMsg}
                        </div>
                        <div className="error-actions">
                          <button 
                            className="btn-error-action retry" 
                            onClick={() => handleRetry(comment.id, comment.text)}
                            title="Thử lại gửi bình luận"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
                            </svg>
                            Gửi lại
                          </button>
                          <button 
                            className="btn-error-action delete" 
                            onClick={() => handleDeleteComment(comment.id)}
                            title="Xóa bình luận"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                            Xóa
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
            <div ref={commentsEndRef} />
          </div>
        </section>

        {/* Input Form */}
        <form className="comment-form" onSubmit={handleSubmit}>
          <div className="textarea-container">
            <textarea
              className="comment-textarea"
              placeholder="Nhập bình luận của bạn tại đây (tối đa 500 ký tự)..."
              value={inputValue}
              onChange={handleTextChange}
              disabled={isSubmitting}
              rows="3"
            />
            <div className="textarea-footer">
              <span className={`char-counter ${inputValue.length >= 450 ? (inputValue.length >= 500 ? 'limit-max' : 'limit-near') : ''}`}>
                {inputValue.length}/500
              </span>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="submit" 
              className="submit-btn"
              disabled={isSubmitting || !inputValue.trim()}
              title={!inputValue.trim() ? "Vui lòng nhập nội dung bình luận" : "Gửi bình luận"}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Đang gửi...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                  Gửi bình luận
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
