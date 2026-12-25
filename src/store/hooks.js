import { useDispatch, useSelector } from 'react-redux';

/** Typed-style convenience hooks so components never import react-redux directly. */
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
