import React, { type FC } from 'react';

import ForkLibrary from 'apps/modern/features/fork/ForkLibrary';

// FORK: Pass 5 movie library layout.
const Movies: FC = () => <ForkLibrary includeItemTypes='Movie' />;

export default Movies;
