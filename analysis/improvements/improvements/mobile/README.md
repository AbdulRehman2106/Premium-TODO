# Mobile Improvements

## 1. BASE_URL Hardcoded to localhost

### Current Situation
```typescript
// mobile-expo-app/api/client.ts
const BASE_URL = 'http://localhost:8000';
```

### Problem
- Only works when app and backend run on same machine
- Cannot connect to deployed backend
- No environment configuration
- No HTTPS for production

### Impact
Functionality

### Recommended Improvement
Use environment variable with fallback:
```typescript
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';
```

### Implementation Steps
1. Create `.env` file with `EXPO_PUBLIC_API_URL=http://localhost:8000`
2. Update client.ts to use env var
3. Add `.env.example` for documentation
4. Configure for production URL

### Estimated Effort
Low (15 min)

### Priority
Critical

### Expected Benefits
- Mobile app connects to real backend
- Environment-specific configs

### Confidence
High

---

## 2. No Auth Token Refresh Logic

### Current Situation
```typescript
// api/client.ts
export async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}
```
If a request returns 401, the token is expired but there's no refresh logic.

### Problem
- Expired tokens cause 401 errors with no recovery
- User must log in again
- No refresh token mechanism on mobile

### Impact
UX

### Recommended Improvement
Add token refresh interceptor:
```typescript
export async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  
  if (response.status === 401 && token) {
    // Try refresh
    const refreshToken = await SecureStore.getItemAsync('neural_refresh_token');
    if (refreshToken) {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        await setToken(data.access_token);
        await SecureStore.setItemAsync('neural_refresh_token', data.refresh_token);
        // Retry original request with new token
        options.headers = { ...options.headers, Authorization: `Bearer ${data.access_token}` };
        return fetch(`${BASE_URL}${path}`, options);
      }
    }
    // Refresh failed — force re-login
    await removeToken();
  }
  
  return response;
}
```

### Implementation Steps
1. Add refresh logic to `fetchWithAuth` in `api/client.ts`
2. Create `api/auth.ts` for auth-specific calls
3. Add login screen navigation on auth failure

### Estimated Effort
Medium (2-3 hours)

### Priority
High

### Expected Benefits
- Seamless token refresh
- Persistent sessions on mobile

### Confidence
High

---

## 3. React-Native Navigation Types Not Exported

### Current Situation
```typescript
// App.tsx
export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  AddTask: undefined;
};
```
Type is declared but not imported in screen files — screens use `any` or `undefined` for navigation props.

### Problem
- No type safety for navigation
- Route params untyped
- Screen navigation props are `any`

### Impact
Maintainability

### Recommended Improvement
Export and use typed navigation across all screens:
```typescript
// screens/HomeScreen.tsx
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Main'>;
export default function HomeScreen({ navigation }: Props) { ... }
```

### Implementation Steps
1. Create `navigation/types.ts` for shared navigation types
2. Import in each screen file
3. Type-check navigation calls

### Estimated Effort
Low (1 hour)

### Priority
Medium

### Expected Benefits
- Type-safe navigation
- Compile-time error detection

### Confidence
High

---

## 4. No Offline/Error States on Mobile

### Current Situation
Mobile screens have no loading or error states. If API is unreachable, screens display empty/blank.

### Problem
- Users see blank screens when offline
- No feedback when operations fail
- No retry mechanism
- Network errors silently ignored

### Impact
UX

### Recommended Improvement
Add loading/error/offline states to all mobile screens:
```typescript
export default function HomeScreen() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setError(null);
      const res = await fetchWithAuth('/tasks/');
      if (!res.ok) throw new Error('Failed to load');
      setTasks(await res.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) return <ActivityIndicator />;
  if (error) return <ErrorView message={error} onRetry={fetchData} />;
  return <TaskList tasks={tasks} refreshing={refreshing} onRefresh={fetchData} />;
}
```

### Implementation Steps
1. Create reusable `LoadingView`, `ErrorView`, `EmptyView` components
2. Add to each screen with try/catch for API calls
3. Add Pull-to-refresh on list screens

### Estimated Effort
Medium (1-2 days)

### Priority
High

### Expected Benefits
- Professional UX on mobile
- Clear feedback for network issues
- Retry capability

### Confidence
High

---

## 5. Expo SDK Version 51 — Update Available

### Current Situation
```json
"expo": "~51.0.0",
"react-native": "0.74.0",
"react": "18.2.0"
```
SDK 51 is outdated. Latest is SDK 52+.

### Problem
- Missing SDK 52 features and improvements
- Potential security patches missing
- Compatibility issues with newer libraries
- Older RN version has known issues

### Impact
Maintainability

### Recommended Improvement
Plan upgrade to Expo SDK 52+:
```bash
npx expo upgrade
```

### Implementation Steps
1. Test upgrade in branch
2. Update `package.json` deprecations
3. Test all screens after upgrade

### Estimated Effort
Medium (1-2 days including testing)

### Priority
Low

### Expected Benefits
- Latest features and fixes
- Better performance
- Updated React Native

### Risks
- Breaking changes in Expo SDK
- Native module compatibility issues

### Confidence
Medium
