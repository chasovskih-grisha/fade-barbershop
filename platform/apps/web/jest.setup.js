import '@testing-library/jest-dom';

// Async server-компонент регіону майстрів (T-4836a) рендериться лише RSC-рушієм
// Next; react-dom 18 під jsdom не вміє резолвити проміс-компонент і валить
// сторінку локації ще до першого assert. Сам компонент покритий окремим
// тестом (locations/[code]/__tests__/barbers.test.tsx), тож у тестах сторінок
// він підміняється порожнім.
jest.mock('./src/app/locations/[code]/LocationBarbers', () => ({
  LocationBarbers: () => null,
}));
