import React from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types';

interface CategoryCardProps {
  category: Category;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="category-card text-decoration-none d-block shadow-sm"
    >
      <img src={category.image} alt={category.name} loading="lazy" />
      <div className="category-overlay">
        <div className="d-flex align-items-center gap-2 mb-1">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center bg-white text-primary"
            style={{ width: 32, height: 32 }}
          >
            <i className={`bi ${category.icon} fs-6`}></i>
          </div>
          <span className="fw-bold fs-5 text-white">{category.name}</span>
        </div>
        <span className="small text-white-75">
          {category.itemCount ? `${category.itemCount}+ professionals` : 'Explore vendors'}
        </span>
      </div>
    </Link>
  );
};
