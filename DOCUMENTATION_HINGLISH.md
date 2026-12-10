# Employee Management System — Basic se End tak Guide

Yeh guide is repository ke current code ko samjhati hai. Project Java + Spring Boot backend, PostgreSQL database, aur HTML/CSS/JavaScript frontend use karta hai. Pehle overall flow samjho, phir file-by-file sections padhte jao. Jahan code mein mismatch ya likely bug hai, wahan **Dhyan dein** likha hai—documentation current code ko describe karti hai, code ko chupke se change nahi karti.

## 1. Project ek nazar mein

User browser mein `login.html` ya dashboard (`index.html`) kholta hai. JavaScript HTTP request bhejti hai. Spring ka controller request leta hai, service rules/logic chalati hai, repository database se baat karti hai, aur JPA entity database row ko Java object banati hai. Response wapas JavaScript ko milta hai aur page update hota hai.

```text
Browser (HTML/CSS/JS)
        │ HTTP + JSON
        ▼
Controller  →  Service  →  Repository  →  PostgreSQL
        ▲                                  │
        └──────── JSON response ───────────┘
```

### Layer ka simple matlab

| Layer | Is project mein | Kaam |
|---|---|---|
| Frontend | `static/*.html`, `*.js`, `*.css` | Form dikhana, input lena, API call karna, result dikhana |
| Controller | `controller/` | URL aur HTTP request ko Java method se jodna |
| Service | `service/` | Business rules: duplicate email, not-found, login |
| Repository | `repository/` | Database read/write; Spring Data JPA implementation banata hai |
| Entity | `entity/` | Java class ↔ database table mapping |
| DTO | `dto/` | Request/response ke liye chhota data object |
| Config | `config/` | Security aur startup par default users |

## 2. Folder aur files ka map

```text
src/main/java/com/example/employee_management/
  EmployeeManagementApplication.java  application start
  DatabaseCreator.java                abhi koi database create nahi karta
  config/SecurityConfig.java          Spring Security beans/rules
  config/UserDataInitializer.java      HR/Manager users startup par banata hai
  controller/AuthController.java      POST /api/auth/login
  controller/EmployeeController.java  employee CRUD endpoints
  dto/LoginRequest.java               email/password input
  dto/LoginResponse.java              login response
  entity/AppUser.java                 users table mapping
  entity/Employee.java                employees table mapping
  repository/AppUserRepository.java   users database queries
  repository/EmployeeRepository.java  employee database queries
  service/AppUserDetailsService.java  Spring Security ko user/password deta hai
  service/AuthService.java            login authentication/session
  service/EmployeeService.java        employee business logic
src/main/resources/
  application.properties              database aur app settings
  static/index.html, script.js, style.css  dashboard
  static/login.html, login.js, login.css   login page
src/test/java/...                     Spring context-load test
pom.xml                               Maven dependencies/build configuration
```

## 3. App start hone par kya hota hai

1. Maven `pom.xml` se Java 21 aur Spring Boot dependencies load karta hai.
2. `EmployeeManagementApplication.main()` mein `SpringApplication.run(...)` Spring application start karta hai.
3. `@SpringBootApplication` component scan karta hai aur controllers, services, repositories/configuration dhoondhta hai.
4. `application.properties` se PostgreSQL connection settings padhi jaati hain. Hibernate `ddl-auto=update` ke karan entity schema ko update karne ki koshish karta hai.
5. `UserDataInitializer.createDefaultUsers()` startup runner deta hai. HR aur Manager emails absent hon to users save hote hain; password encoder password hash karta hai.
6. Web server static files serve karta hai aur API requests leta hai.

`DatabaseCreator.run()` bhi runner hai, lekin iska body khaali hai. Comment ke mutabik database PostgreSQL mein pehle se banana hota hai; yeh class DB create nahi karti.

## 4. Employee data ka end-to-end flow

### Dashboard load

`index.html` ke ant mein `script.js` load hoti hai. `loadEmployees()` `fetch(API_URL)` karti hai, JSON ko `employees` array mein rakhti hai, phir `displayEmployees()` table/pagination/dashboard ko update karta hai.

**Current code mismatch:** `script.js` mein `API_URL = "/api/auth/login"`, jabki employee list endpoint `GET /api/employees` hai. `loadEmployees()` GET login URL par bhejta hai aur employee JSON ke bajay login/error response milega. Add bhi isi constant par POST karta hai; edit/delete `${API_URL}/${id}` banate hain. Backend ke employee endpoints `/api/employees` hain. Yeh current dashboard ko chalne se rokne wala mukhya bug hai.

### Employee add

Form submit → browser validation + JavaScript validation → `fetch` POST JSON → `EmployeeController.addEmployee()` → `EmployeeService.addEmployee()` duplicate email check → `EmployeeRepository.save()` → PostgreSQL row → saved Employee JSON → frontend array/table refresh.

### Employee read

`GET /api/employees` → `getAllEmployees()` → `findAll()` → `List<Employee>` JSON. Ek row ke liye `GET /api/employees/{id}` → `findById()`; ID nahi mila to 404.

### Employee update

Edit button se `editEmployee(id)` existing object dhundhta hai, prompts leta hai, `PUT /api/employees/{id}` bhejta hai. Service pehle employee dhundhti hai; email kisi *doosre* employee ka ho to 409; warna fields set karke save karti hai.

### Employee delete

Delete button → confirmation → `DELETE /api/employees/{id}` → service employee dhundhti hai → repository delete → browser array se item hata kar table redraw.

## 5. Backend: file-by-file

### `EmployeeManagementApplication.java`

- `@SpringBootApplication`: Spring Boot configuration, auto-configuration aur package scanning enable karta hai.
- `main(String[] args)`: Java program ka entry point. `SpringApplication.run(...)` Spring context aur embedded server start karta hai.

### `DatabaseCreator.java`

- `@Component`: Spring is class ko manage karta hai.
- `implements CommandLineRunner`: app startup ke baad `run(...)` invoke hota hai.
- `run(String... args)`: abhi khaali hai. Naam se database banane ka impression ho sakta hai, par method kuch create nahi karta.

### `entity/Employee.java`

- `@Entity`: JPA ko batata hai ki class database entity hai.
- `@Table(name="employees")`: table ka naam `employees`.
- `@Id`: primary key field `id`.
- `@GeneratedValue(IDENTITY)`: database identity/auto-increment se ID generate kare.
- Fields: `name`, `email`, `department`, `salary`, `status` employee data rakhte hain.
- `@Column(unique=true, nullable=false)` email par unique aur non-null constraint lagata hai.
- No-argument constructor JPA ko object banane deta hai.
- Har `getX()` field read karta hai; `setX(value)` field assign karta hai. JSON binding aur JPA in properties ka istemal karte hain.

### `entity/AppUser.java`

Employee jaisi JPA entity, table `users`. `id` generated hota hai; `name`, `email`, `password`, `role` columns hain. Email unique/non-null hai. Getter/setter data read/write karte hain. Password column mein initializer ke zariye encoded password save hota hai.

### `repository/EmployeeRepository.java`

- `extends JpaRepository<Employee, Long>`: common CRUD methods Spring khud deta hai—`save`, `findAll`, `findById`, `delete` etc. `Long` ID ka Java type hai.
- `existsByEmail(email)`: Spring Data method name se email existence query banata hai.
- `existsByEmailAndIdNot(email, id)`: update mein same email ko kisi aur ID ke paas hone par true deta hai.

### `repository/AppUserRepository.java`

- `JpaRepository<AppUser, Long>` se user CRUD.
- `findByEmail(email)` `Optional<AppUser>` deta hai: user mil bhi sakta hai, absent bhi.
- `existsByEmail(email)` default account duplicate banane se rokta hai.
- `@Repository` repository component ko mark karta hai (Spring Data ise automatically implement karta hai).

### `service/EmployeeService.java`

- `@Service`: business logic bean.
- Constructor `EmployeeRepository` leta hai. Spring dependency injection se instance pass karta hai.
- `addEmployee(employee)`: email pehle se ho to `ResponseStatusException(CONFLICT)` yani HTTP 409; warna `save()`.
- `getAllEmployees()`: repository ka `findAll()` return.
- `getEmployeeById(id)`: `findById` ka Optional unwrap karta hai; missing par 404 `NOT_FOUND` exception.
- `updateEmployee(id, employee)`: pehle existing record leta hai (missing par 404); phir check karta hai email kisi doosre ID ka to nahi (409); existing object ke 5 fields set karke save karta hai. Existing ID ko request body se overwrite nahi karta.
- `deleteEmployee(id)`: pehle existence check; phir repository delete.

### `controller/EmployeeController.java`

- `@RestController`: methods ke return values response body/JSON bante hain.
- `@RequestMapping("/api/employees")`: class ke sab routes ka base path.
- `@CrossOrigin(origins="*")`: cross-origin browser requests allow karne ka annotation.
- Constructor `EmployeeService` inject karta hai.
- `@PostMapping addEmployee(@RequestBody Employee)`: request JSON → Employee; service call; 200 + saved JSON.
- `@GetMapping getAllEmployees()`: 200 + employees ki list.
- `@GetMapping("/{id}") getEmployeeById(@PathVariable Long id)`: URL ka id argument banta hai.
- `@PutMapping("/{id}") updateEmployee(...)`: URL ID aur request JSON lekar update karta hai.
- `@DeleteMapping("/{id}") deleteEmployee(...)`: service deletion ke baad success string deta hai.
- `ResponseEntity<T>` HTTP response aur body ko represent karta hai.

### Login DTOs

`LoginRequest.java` mein `email`, `password`, empty constructor aur getters/setters hain. `@RequestBody` Jackson JSON properties ko is object mein bhar sakta hai.

`LoginResponse.java` mein `name`, `email`, `role` hain. Constructor fields set karta hai; getters JSON serialization mein values expose karte hain. Password response mein nahi bheja jata.

### `service/AppUserDetailsService.java`

- `implements UserDetailsService`: Spring Security ka user lookup contract.
- Constructor `AppUserRepository` inject karta hai.
- `loadUserByUsername(email)`: yahan username ki jagah email lookup key hai. Email absent ho to `UsernameNotFoundException`; warna Spring Security `UserDetails` banata hai.
- `.username(email)`, `.password(encodedPassword)`, `.roles(role)`: security ko identity, stored hash aur role deta hai. `.roles("HR")` authority ko aam taur par `ROLE_HR` ke roop mein map karta hai.

### `config/SecurityConfig.java`

- `@Configuration`: bean definitions wali configuration class.
- `passwordEncoder()`: BCrypt encoder return karta hai; encoding one-way hash hai, plaintext compare/return nahi hota.
- `authenticationProvider(...)`: DAO provider ko user lookup service aur password encoder deta hai.
- `authenticationManager(...)`: Spring ki authentication configuration se manager leta hai; login service isi se credentials verify karti hai.
- `securityFilterChain(...)`: CSRF disable karta hai, custom provider register karta hai, aur `anyRequest().permitAll()` se tamam HTTP requests ko bina login allow karta hai.

**Samajhne layak security behavior:** login endpoint credentials check karta hai aur session context save karta hai, lekin `permitAll()` ke kaaran employee CRUD routes authenticated session enforce nahi karte. Session ban jana apne aap authorization nahi hai.

### `service/AuthService.java`

- Constructor `AuthenticationManager` aur user repository inject karta hai.
- `login(request, httpRequest)`: email/password se `UsernamePasswordAuthenticationToken` banata hai; manager `authenticate()` ke through password verify karta hai. Success ke baad naya `SecurityContext` banakar authentication set karta hai, thread context mein rakhta hai, aur HTTP session mein Spring Security context key ke tahat save karta hai. Phir email se `AppUser` leta hai aur name/email/role ka `LoginResponse` deta hai.
- Galat credentials par authentication exception throw ho sakti hai; controller mein explicit error mapping nahi dikh rahi.

### `controller/AuthController.java`

- `@RestController`, base `@RequestMapping("/api/auth")`, wildcard `@CrossOrigin`.
- Constructor `AuthService` inject karta hai.
- `@PostMapping("/login") login(...)`: `LoginRequest` JSON aur servlet request leta hai; service ka login response return karta hai. Full route `POST /api/auth/login`.
- Upar comment kiya hua purana login method active nahi hai; Java comments compile/run nahi hote.

### `config/UserDataInitializer.java`

- `@Configuration`: bean configuration.
- `@Value("${app.users.hr.password}")` aur manager equivalent property/environment values inject karte hain.
- `createDefaultUsers(...)`: startup `CommandLineRunner` banata hai. HR email absent ho to HR user, Manager absent ho to Manager user banata hai. Password ko `passwordEncoder.encode(...)` karke save karta hai. Existing users ka password overwrite nahi karta.
- Environment variables missing hon to required property resolution ke dauran startup fail ho sakta hai.

## 6. Frontend: files aur JavaScript functions

### `static/index.html`

HTML page ka structure hai—sidebar, dashboard cards, add form, search/filter controls, employee table, pagination/export/print buttons. `id` attributes JavaScript ke `getElementById()` ke saath link hain. `script.js` body ke aakhir mein load hoti hai; table rows `employeeTable` mein inject hote hain.

### `static/script.js`: top-level values

- `API_URL`: backend request URL constant. **Is waqt login endpoint par set hai; employee CRUD ke liye is constant ki value `/api/employees` honi chahiye.**
- `employees`: browser memory mein loaded employee objects ki array. Add/edit/delete ke baad isi ko update kiya jata hai.
- `currentPage`: abhi selected page number, 1 se shuru.
- `rowsPerPage`: ek table page mein maximum 5 rows.

### `script.js` functions

| Function | Kya karti hai | Input/output aur key steps |
|---|---|---|
| `escapeHTML(value)` | Text ko HTML injection ke liye escape karti hai | `& < > " '` entities bante hain; nullish value empty string. Table text cells ke liye. |
| `displayEmployees(data)` | Table rows aur pagination render karti hai | Table clear, page slice (`slice(start,end)`), har row HTML, page label, phir dashboard update. Salary ko `en-IN` format. |
| `loadEmployees()` | Backend se initial list mangti hai | `fetch(API_URL)` → status check → `response.json()` → `employees` → render; failure console + alert. |
| `saveEmployees()` | Employees localStorage mein JSON ke roop mein rakhti hai | `JSON.stringify` aur `localStorage.setItem`; current main flow mein call nahi hoti, database ka replacement nahi. |
| `updateDashboard()` | Card counts update karti hai | Array length, Active employees filter, unique normalized departments ka `Set.size`. |
| `searchEmployee()` | Search, department filter aur salary sort | Naam/email substring; optional department exact match; salary ascending/descending; result `displayEmployees`. |
| `addEmployee()` | Add form dikhati hai | `display:block`, smooth scroll. HTML link/button se call. |
| `hideEmployeeForm()` | Form band aur reset karti hai | Section `display:none`; form `.reset()`. Cancel aur successful add ke baad. |
| Form `submit` handler | Employee validate aur POST karta hai | `preventDefault`, input read/trim, name/email/salary/duplicate checks, JSON POST, returned object array mein, filters reset, render, form hide, toast. |
| `editEmployee(id)` | Existing employee update | Array mein ID find; prompt fields; validation; PUT; saved object se array replace; current filter ke mutabik redraw. |
| `deleteEmployee(id)` | Employee delete | Confirm; DELETE; array se ID filter out; redraw + toast. |
| `nextPage()` | Agle page par | Total page calculate; bounds ke andar page increment aur search/render. |
| `previousPage()` | Pichhle page par | Page 1 se upar ho to decrement aur render. |
| `exportEmployees()` | Puri employee array CSV mein download | Header + rows; quotes double karke CSV escape; Blob aur temporary link download. |
| `clearFilters()` | Search/filter controls reset karne ka irada | Values empty, page 1, list render. **`statusFilter` HTML mein nahi hai; `getElementById` null hoga aur `.value` par error aayega.** |
| `showToast(message)` | Green toast text dikhati hai | `#toast` text set, `show` class add; 3 second baad class remove. |
| `printEmployees()` | Employee section print dialog | Section HTML nayi window mein likhta hai; print aur close. Popup blocker ke kaaran window na khul sakti hai. |

### `static/login.html` aur `login.js`

HTML email/password form aur error message container deta hai. `login.js` submit par default page reload rokta hai, fields padhta hai, `POST http://localhost:8080/api/auth/login` JSON bhejta hai, response parse karta hai. Error ho to `#errorMessage` mein dikhata hai. Success par `sessionStorage.loggedInUser` mein name/email/role save karke `/index.html` par redirect karta hai.

`sessionStorage` sirf browser tab/session storage hai; frontend is value ko employee API authorization header mein nahi bhejta. Backend cookie session bhej raha ho to browser ki same-origin/cookie settings bhi matter karti hain.

### CSS files

- `style.css`: dashboard layout, sidebar, cards, form, table, buttons, toast aur responsive media queries define karta hai. `.class`, `#id`, element selectors HTML nodes ko style karte hain. `@media` chhoti screen par layout badalta hai.
- `login.css`: login page centering, card, labels, inputs, button aur error text styling.

## 7. HTTP endpoints quick reference

| Method | URL | Body | Expected job |
|---|---|---|---|
| POST | `/api/auth/login` | `{"email":"...","password":"..."}` | Credentials verify; user name/email/role response |
| POST | `/api/employees` | employee JSON | Naya employee; duplicate email par 409 |
| GET | `/api/employees` | — | Employee list |
| GET | `/api/employees/{id}` | — | ID se ek employee; missing par 404 |
| PUT | `/api/employees/{id}` | employee JSON | Employee update; duplicate email 409, missing 404 |
| DELETE | `/api/employees/{id}` | — | Delete; missing 404 |

Employee JSON ka example: `{"name":"Asha Rao","email":"asha@example.com","department":"IT","salary":65000,"status":"Active"}`. ID database generate karta hai.

## 8. Configuration aur local run

1. PostgreSQL chalu ho aur `employee_management` database bana ho. `DatabaseCreator` DB create nahi karta.
2. `application.properties` mein URL/username/password apne local DB se match hone chahiye. Credentials source control mein hard-code karne ke bajay environment/secrets use karna behtar hai.
3. `EMS_HR_PASSWORD` aur `EMS_MANAGER_PASSWORD` environment variables set karein; ye default users banane ke waqt padhe jaate hain.
4. IntelliJ se `EmployeeManagementApplication.main()` run karein, ya PowerShell mein `./mvnw.cmd spring-boot:run`.
5. Login page `/login.html`, dashboard `/index.html`; server default port aam taur par 8080 hota hai.

`pom.xml` Maven project metadata aur dependencies rakhta hai: Spring Web MVC, Security, Data JPA, Validation, PostgreSQL runtime driver, DevTools, Lombok aur test starters. Java version 21 aur Spring Boot parent version file mein defined hain. Maven dependency ko download/compile/run manage karta hai.

## 9. Debugging: problem ko layer tak kaise trace karein

### Employee list nahi dikh rahi

1. Browser DevTools → Network kholo; page reload karo.
2. Request URL/method dekho. Current script GET `/api/auth/login` karegi; list ka sahi backend route GET `/api/employees` hai.
3. Response status/body dekho. Phir `EmployeeController.getAllEmployees()` breakpoint, `EmployeeService.getAllEmployees()`, aur repository call tak step karo.
4. Server console mein datasource, SQL ya mapping error dekho.

### Add/update/delete fail

Network tab mein URL, HTTP method, JSON request aur response status dekho. Backend mein controller entry par breakpoint lagao, phir service validation, repository save/delete, database row ko follow karo. `409` email duplicate; `404` ID absent; `500` server exception/config issue ho sakta hai.

### Login fail

Network request `POST /api/auth/login` aur JSON fields dekho. `AuthController.login` → `AuthService.login` → `AuthenticationManager.authenticate` → `AppUserDetailsService.loadUserByUsername` → repository tak step karo. User row hai? Startup env password set tha? BCrypt hash match kar raha hai? Server log mein exception dekho.

### Page par JavaScript error

Browser DevTools Console mein pehli red error padho. `clearFilters()` par statusFilter null error expected hai, kyunki index page mein `id="statusFilter"` nahi mila. Request bug fix karne ke baad frontend list flow dobara verify karo.

### Breakpoint lagane ki jagah

- Request routing: controller method ke pehle line par.
- Rule/validation: service `if` condition par.
- Database: repository invocation se pehle/baad aur SQL/server log.
- UI data: `fetch` ke baad, `employees = ...`, `displayEmployees` ke andar.
- Login: `login.js` fetch se pehle; phir backend ke upar diye chain mein.

## 10. Java syntax jo baar-baar dikhegi

- `package ...;`: class ka namespace/path.
- `import ...;`: doosre package ki class use karne deta hai.
- `private`: field/method sirf class ke andar visible.
- `final`: reference constructor ke baad dobara assign nahi hoga.
- `Long`, `Double`, `String`: object/reference types; `List<Employee>` typed list.
- `Optional<T>`: value ho bhi sakti hai, absent bhi; `orElseThrow` absent par exception deta hai.
- `@Annotation`: Spring/JPA ko metadata/instruction, jaise `@Service`, `@Entity`.
- Constructor injection: dependency constructor parameter mein aati hai; Spring bean provide karta hai.
- `return`: method ka result caller ko wapas.
- `throw`: normal flow rok kar exception bhejna; Spring HTTP exception ko status response mein map kar sakta hai.
- `try/catch`: exception-prone operation chalana aur failure handle karna.
- `@RequestBody`: JSON request body ko Java object mein convert.
- `@PathVariable`: URL segment, jaise `{id}`, ko method argument mein convert.

## 11. Current code mein dhyan rakhne wali baatein

1. **Dashboard API URL mismatch:** `script.js` ka `API_URL` login route hai, employee route nahi. `login.js` apna login URL alag se use karta hai. Current dashboard ke fetches isliye expected employee CRUD tak nahi pahunchte.
2. **Clear Filters missing element:** `clearFilters()` `statusFilter` dhoondhta hai, par `index.html` mein aisa element nahi hai; click par JavaScript error.
3. **Authorization:** Security config mein `anyRequest().permitAll()` hai. Employee endpoints login ke baad hi accessible enforce nahi hote.
4. **Validation:** frontend par kuch checks hain, lekin employee controller/entity par Jakarta validation annotations (`@Valid`, `@NotBlank` etc.) nazar nahi aate; API ko direct call karne par browser validation apply nahi hogi.
5. **`saveEmployees()` unused:** main list PostgreSQL se aani chahiye; localStorage helper abhi normal CRUD flow ka hissa nahi.
6. **Static welcome text:** `index.html` mein “Welcome, Somesh!” fixed text hai; logged-in user name se dynamically bind nahi.
7. **Department count:** `updateDashboard()` `department.trim()` assume karta hai; database mein null department hua to frontend error aa sakta hai.
8. **Status case sensitivity:** active count exact `"Active"` compare karta hai; API se casing alag aaye to count mein include nahi hoga.
9. **Demo-level login flow:** login session save hota hai, lekin dashboard route ya employee APIs par access check nahi; sessionStorage mein user info hona server authorization ka proof nahi.

Yeh list debugging/learning ke liye code se nikle observations hain; is documentation task mein application source files modify nahi ki gayi hain.

## 12. Ek request ko line by line practice karne ka tareeqa

“Add Employee” par click karke form bharo aur Save dabao. Pehle browser console/network dekho. Frontend submit handler mein breakpoint lagao; `name`, `email`, `department`, `salary`, `status` inspect karo. `JSON.stringify` ke baad request body dekho. Backend mein controller breakpoint par aao, `employee` object inspect karo; service mein duplicate check; repository save ke baad generated `id` dekho; response browser mein dekho; `employees` array aur table DOM mein saved row dekho. Is tarah ek hi field ka safar input → JSON → Java object → DB → response → UI trace hota hai.

> Note: current `API_URL` mismatch pehle request ko galat route par bhejega. End-to-end employee practice karne ke liye us mismatch ko source code mein sahi karna hoga; yeh guide khud code change nahi karti.
