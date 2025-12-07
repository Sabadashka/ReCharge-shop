import React from 'react';
import { Pagination } from 'react-bootstrap';
import './PaginationStyles.css';

const PaginationComponent = ({ currentPage, totalPages, handlePageChange }) => {
    return (
        totalPages > 1 && (
            <Pagination className="mt-4 d-flex justify-content-center align-items-center">
                <Pagination.Prev
                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="custom-pagination-btn"
                />
                {[...Array(totalPages)].map((_, index) => (
                    <Pagination.Item
                        key={index + 1}
                        active={index + 1 === currentPage}
                        onClick={() => handlePageChange(index + 1)}
                        className={`custom-pagination-item ${index + 1 === currentPage ? 'active' : ''}`}
                    >
                        {index + 1}
                    </Pagination.Item>
                ))}
                <Pagination.Next
                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="custom-pagination-btn"
                />
            </Pagination>
        )
    );
};

export default PaginationComponent;
