const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../models');

beforeAll(async () => {
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  await sequelize.sync({ force: true });
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
});

describe('CAMPASS 5대 라우터 및 N:M 수강신청·강의평 통합 테스트', () => {
  test('1. /courses - 과목 등록 및 다대다(N:M) 수강신청 조회', async () => {
    const createRes = await request(app)
      .post('/courses')
      .send({
        title: 'AI웹개발',
        professor: '김교수',
        room: '갈멜관 201호',
        credits: 3,
        semester: '2026-2',
      });
    expect(createRes.statusCode).toBe(201);

    const enroll1 = await request(app)
      .post('/courses/1/enroll')
      .send({ userId: 'student1', userName: '김예인' });
    expect(enroll1.statusCode).toBe(201);

    const enroll2 = await request(app)
      .post('/courses/1/enroll')
      .send({ userId: 'student2', userName: '토벡이' });
    expect(enroll2.statusCode).toBe(201);

    const listRes = await request(app).get('/courses?semester=2026-2');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body[0].Users.length).toBe(2);
  });

  test('2. /reviews - 강의평 등록 및 과목·작성자 조인 조회', async () => {
    const createRes = await request(app)
      .post('/reviews')
      .send({
        courseId: 1,
        userId: 'student1',
        rating: 5,
        semester: '2026-2',
        content: '자세한 설명애 이해가 잘 됩니다.',
      });
    expect(createRes.statusCode).toBe(201);

    const listRes = await request(app).get('/reviews?courseId=1');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body[0].Course.title).toBe('AI웹개발2');
  });

  test('3. /assignments - 과목 연계(1:N) 과제 등록 및 조회', async () => {
    const createRes = await request(app)
      .post('/assignments')
      .send({
        CourseId: 1,
        courseTitle: 'AI웹개발',
        title: 'REST API 설계서 및 프로젝트 제출',
        dueDate: '2026-11-25',
      });
    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.CourseId).toBe(1);
  });

  test('4. /activities - 대외활동 등록', async () => {
    const createRes = await request(app)
      .post('/activities')
      .send({
        name: '개발이제일쉬웠어요',
        role: '백엔드 개발자',
        period: '2026.03 ~ 2026.11',
        description: 'Node.js 및 Express 스터디 참여',
      });
    expect(createRes.statusCode).toBe(201);
  });

  test('5. /certificates - 자격증 등록', async () => {
    const createRes = await request(app)
      .post('/certificates')
      .send({
        title: '정보처리기사',
        issuer: '한국산업인력공단',
        score: '합격',
        issueDate: '2026-06-15',
      });
    expect(createRes.statusCode).toBe(201);
  });
});

afterAll(async () => {
  await sequelize.close();
});