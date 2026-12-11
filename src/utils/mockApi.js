// Simulated asynchronous REST API endpoints for createAsyncThunk demonstrations

const REMOTE_STUDENTS_SEED = [
  {
    id: 'STU106',
    name: 'Ananya Verma',
    department: 'Computer Science',
    semester: '4',
    section: 'A',
    email: 'ananya.verma@university.edu',
  },
  {
    id: 'STU107',
    name: 'Rohan Kulkarni',
    department: 'Electronics',
    semester: '4',
    section: 'B',
    email: 'rohan.kulkarni@university.edu',
  },
  {
    id: 'STU108',
    name: 'Meera Nair',
    department: 'Computer Science',
    semester: '6',
    section: 'A',
    email: 'meera.nair@university.edu',
  },
];

export const fetchRemoteStudentsApi = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.05) {
        reject(new Error('Simulated network timeout while fetching remote student directory.'));
      } else {
        resolve(REMOTE_STUDENTS_SEED);
      }
    }, 650);
  });

export const syncAttendanceBatchApi = (records) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!Array.isArray(records)) {
        reject(new Error('Invalid attendance payload.'));
      } else {
        resolve({
          syncedCount: records.length,
          timestamp: new Date().toISOString(),
          records,
        });
      }
    }, 600);
  });
