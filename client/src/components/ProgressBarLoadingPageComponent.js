import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { useEffect } from 'react';

const ProgressBarLoadingPageComponent = ({ isLoading }) => {
    useEffect(() => {
        if (isLoading) {
            NProgress.start();
        } else {
            NProgress.done();
        }
        return () => {
            NProgress.done();
        };
    }, [isLoading]);

    return null;
};

export default ProgressBarLoadingPageComponent;
