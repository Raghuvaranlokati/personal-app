// app/finances.tsx
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Building,
  Car,
  Check,
  Coffee,
  DollarSign,
  Edit2,
  Film,
  Gift,
  Heart,
  Home,
  Music,
  PiggyBank,
  Pizza,
  Plane,
  Plus,
  School,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  TrendingDown,
  TrendingUp,
  Utensils,
  Wallet,
  X
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../lib/firebase';

const { width, height } = Dimensions.get('window');

interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  date: Date;
  account: string;
  note: string;
  createdAt: Timestamp;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  type: 'income' | 'expense';
  isBuiltIn: boolean;
  usageCount: number;
  color: string;
}

interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: number;
  year: number;
}

const ACCOUNTS = ['Cash', 'Bank Account', 'Credit Card', 'Digital Wallet'];

const ICON_MAP: { [key: string]: any } = {
  'home': Home,
  'shopping-bag': ShoppingBag,
  'utensils': Utensils,
  'car': Car,
  'school': School,
  'heart': Heart,
  'plane': Plane,
  'film': Film,
  'building': Building,
  'pizza': Pizza,
  'coffee': Coffee,
  'music': Music,
  'shopping-cart': ShoppingCart,
  'briefcase': Briefcase,
  'gift': Gift,
  'dollar-sign': DollarSign,
  'book-open': BookOpen,
  'trending-up': TrendingUp,
  'default': DollarSign
};

const BUILT_IN_CATEGORIES: Omit<Category, 'id' | 'usageCount'>[] = [
  { name: 'Transport', icon: 'car', type: 'expense', isBuiltIn: true, color: '#3B82F6' },
  { name: 'Food', icon: 'utensils', type: 'expense', isBuiltIn: true, color: '#10B981' },
  { name: 'Shopping', icon: 'shopping-bag', type: 'expense', isBuiltIn: true, color: '#8B5CF6' },
  { name: 'Rent', icon: 'home', type: 'expense', isBuiltIn: true, color: '#F59E0B' },
  { name: 'Hostel', icon: 'building', type: 'expense', isBuiltIn: true, color: '#EF4444' },
  { name: 'Bills', icon: 'dollar-sign', type: 'expense', isBuiltIn: true, color: '#06B6D4' },
  { name: 'Entertainment', icon: 'film', type: 'expense', isBuiltIn: true, color: '#EC4899' },
  { name: 'Education', icon: 'school', type: 'expense', isBuiltIn: true, color: '#6366F1' },
  { name: 'Course', icon: 'book-open', type: 'expense', isBuiltIn: true, color: '#14B8A6' },
  { name: 'Medical', icon: 'heart', type: 'expense', isBuiltIn: true, color: '#F43F5E' },
  { name: 'Fitness', icon: 'dollar-sign', type: 'expense', isBuiltIn: true, color: '#84CC16' },
  { name: 'Gifts', icon: 'gift', type: 'expense', isBuiltIn: true, color: '#F97316' },
  { name: 'Travel', icon: 'plane', type: 'expense', isBuiltIn: true, color: '#0EA5E9' },
  { name: 'Subscriptions', icon: 'music', type: 'expense', isBuiltIn: true, color: '#8B5CF6' },
  { name: 'Salary', icon: 'dollar-sign', type: 'income', isBuiltIn: true, color: '#10B981' },
  { name: 'Freelance', icon: 'briefcase', type: 'income', isBuiltIn: true, color: '#3B82F6' },
  { name: 'Investment', icon: 'trending-up', type: 'income', isBuiltIn: true, color: '#8B5CF6' },
  { name: 'Gift Income', icon: 'gift', type: 'income', isBuiltIn: true, color: '#F59E0B' },
];

const ICON_OPTIONS = [
  { name: 'Home', value: 'home' },
  { name: 'Shopping', value: 'shopping-bag' },
  { name: 'Food', value: 'utensils' },
  { name: 'Transport', value: 'car' },
  { name: 'Education', value: 'school' },
  { name: 'Health', value: 'heart' },
  { name: 'Travel', value: 'plane' },
  { name: 'Entertainment', value: 'film' },
  { name: 'Bills', value: 'dollar-sign' },
  { name: 'Gift', value: 'gift' },
  { name: 'Business', value: 'briefcase' },
  { name: 'Coffee', value: 'coffee' },
  { name: 'Music', value: 'music' },
  { name: 'Shopping Cart', value: 'shopping-cart' },
  { name: 'Book', value: 'book-open' },
  { name: 'Building', value: 'building' },
];

export default function FinanceDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'budget'>('overview');

  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense' as 'income' | 'expense',
    categoryId: '',
    date: new Date().toISOString().split('T')[0],
    account: ACCOUNTS[0],
    note: ''
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    icon: 'dollar-sign',
    type: 'expense' as 'income' | 'expense'
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(300)).current;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTransactions = transactions.filter(t => {
    const date = new Date(t.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const income = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = income - expenses;
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        const transactionsQuery = query(
          collection(db, 'transactions'),
          orderBy('date', 'desc')
        );
        
        const transactionsSnapshot = await getDocs(transactionsQuery);
        const transactionsData = transactionsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          date: doc.data().date.toDate()
        })) as Transaction[];
        setTransactions(transactionsData);

        const categoriesQuery = collection(db, 'categories');
        const categoriesSnapshot = await getDocs(categoriesQuery);
        const categoriesData = categoriesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Category[];

        if (categoriesData.length === 0) {
          for (const cat of BUILT_IN_CATEGORIES) {
            await addDoc(collection(db, 'categories'), {
              ...cat,
              usageCount: 0,
              createdAt: Timestamp.now()
            });
          }
          const newSnapshot = await getDocs(categoriesQuery);
          const newData = newSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Category[];
          setCategories(newData);
        } else {
          setCategories(categoriesData);
        }

        const currentMonthNum = new Date().getMonth() + 1;
        const currentYearNum = new Date().getFullYear();
        const budgetsQuery = query(
          collection(db, 'budgets'),
          where('month', '==', currentMonthNum),
          where('year', '==', currentYearNum)
        );
        
        const budgetsSnapshot = await getDocs(budgetsQuery);
        const budgetsData = budgetsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Budget[];
        setBudgets(budgetsData);

        setIsLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (showAddModal || showCategoryModal) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(300);
    }
  }, [showAddModal, showCategoryModal]);

  const handleAddTransaction = async () => {
    if (!formData.amount || !formData.categoryId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const transactionData = {
        amount: parseFloat(formData.amount),
        type: formData.type,
        categoryId: formData.categoryId,
        date: Timestamp.fromDate(new Date(formData.date)),
        account: formData.account,
        note: formData.note,
        createdAt: Timestamp.now()
      };

      if (editingTransaction) {
        await updateDoc(doc(db, 'transactions', editingTransaction.id), transactionData);
      } else {
        await addDoc(collection(db, 'transactions'), transactionData);
      }

      const category = categories.find(c => c.id === formData.categoryId);
      if (category) {
        await updateDoc(doc(db, 'categories', formData.categoryId), {
          usageCount: category.usageCount + 1
        });
      }

      resetForm();
      setShowAddModal(false);
      Alert.alert('Success', 'Transaction saved successfully');
    } catch (error) {
      console.error('Error saving transaction:', error);
      Alert.alert('Error', 'Failed to save transaction');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'transactions', id));
              Alert.alert('Success', 'Transaction deleted successfully');
            } catch (error) {
              console.error('Error deleting transaction:', error);
              Alert.alert('Error', 'Failed to delete transaction');
            }
          }
        }
      ]
    );
  };

  const handleAddCategory = async () => {
    if (!categoryForm.name.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    try {
      const categoryData = {
        ...categoryForm,
        isBuiltIn: false,
        usageCount: 0,
        color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'categories'), categoryData);
      
      setCategoryForm({ name: '', icon: 'dollar-sign', type: 'expense' });
      setShowCategoryModal(false);
      Alert.alert('Success', 'Category created successfully');
    } catch (error) {
      console.error('Error adding category:', error);
      Alert.alert('Error', 'Failed to create category');
    }
  };

  const resetForm = () => {
    setFormData({
      amount: '',
      type: 'expense',
      categoryId: '',
      date: new Date().toISOString().split('T')[0],
      account: ACCOUNTS[0],
      note: ''
    });
    setEditingTransaction(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getIconComponent = (iconName: string) => {
    const IconComponent = ICON_MAP[iconName] || ICON_MAP['default'];
    return <IconComponent size={24} color="#FFFFFF" />;
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#111827', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ 
          width: 48, 
          height: 48, 
          borderRadius: 24, 
          borderWidth: 2, 
          borderColor: 'transparent',
          borderTopColor: '#3B82F6',
          borderBottomColor: '#3B82F6',
        }} />
        <Text style={{ color: '#FFFFFF', marginTop: 16, fontSize: 16 }}>Loading...</Text>
      </View>
    );
  }

  const renderOverview = () => (
    <ScrollView 
      style={{ flex: 1 }} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 24 }}>Financial Overview</Text>
        
        <Animated.View 
          style={{ 
            opacity: fadeAnim,
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderRadius: 16,
            padding: 24,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: '#374151'
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Total Balance</Text>
              <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', marginTop: 8 }}>
                {formatCurrency(totalBalance)}
              </Text>
            </View>
            <Wallet size={32} color="#60A5FA" />
          </View>
        </Animated.View>

        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 24 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#374151' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Monthly Income</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <TrendingUp size={20} color="#10B981" />
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#10B981', marginLeft: 8 }}>
                {formatCurrency(income)}
              </Text>
            </View>
          </View>
          
          <View style={{ flex: 1, backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#374151' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Monthly Expense</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <TrendingDown size={20} color="#EF4444" />
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#EF4444', marginLeft: 8 }}>
                {formatCurrency(expenses)}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 24, marginBottom: 24, borderWidth: 1, borderColor: '#374151' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View>
              <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Savings Rate</Text>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' }}>
                {savingsRate.toFixed(1)}%
              </Text>
            </View>
            <PiggyBank size={32} color="#A78BFA" />
          </View>
          
          <View style={{ width: '100%', backgroundColor: '#374151', height: 12, borderRadius: 6, overflow: 'hidden' }}>
            <View 
              style={{ 
                height: '100%',
                backgroundColor: '#10B981',
                borderRadius: 6,
                width: `${Math.min(savingsRate, 100)}%`
              }}
            />
          </View>
        </View>

        <View style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => setActiveTab('transactions')}>
              <Text style={{ color: '#60A5FA', fontSize: 14 }}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {transactions.slice(0, 5).map((transaction) => {
            const category = categories.find(c => c.id === transaction.categoryId);
            const IconComponent = category ? ICON_MAP[category.icon] || DollarSign : DollarSign;
            
            return (
              <TouchableOpacity
                key={transaction.id}
                style={{ backgroundColor: 'rgba(31, 41, 55, 0.3)', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#374151' }}
                onPress={() => {
                  setEditingTransaction(transaction);
                  setFormData({
                    amount: transaction.amount.toString(),
                    type: transaction.type,
                    categoryId: transaction.categoryId,
                    date: new Date(transaction.date).toISOString().split('T')[0],
                    account: transaction.account,
                    note: transaction.note
                  });
                  setShowAddModal(true);
                }}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ width: 48, height: 48, borderRadius: 8, backgroundColor: 'rgba(55, 65, 81, 0.5)', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <IconComponent size={24} color="#FFFFFF" />
                    </View>
                    <View>
                      <Text style={{ color: '#FFFFFF', fontWeight: '500' }}>{category?.name || 'Uncategorized'}</Text>
                      <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
                        {formatDate(transaction.date)} • {transaction.account}
                      </Text>
                    </View>
                  </View>
                  
                  <Text 
                    style={{ 
                      fontSize: 18, 
                      fontWeight: 'bold',
                      color: transaction.type === 'income' ? '#10B981' : '#EF4444'
                    }}
                  >
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 16 }}>Budget Overview</Text>
          <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#374151' }}>
            {budgets.length > 0 ? (
              budgets.map((budget) => {
                const category = categories.find(c => c.id === budget.categoryId);
                const spent = transactions
                  .filter(t => t.categoryId === budget.categoryId && t.type === 'expense')
                  .reduce((sum, t) => sum + t.amount, 0);
                const percentage = (spent / budget.amount) * 100;
                
                return (
                  <View key={budget.id} style={{ marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text style={{ color: '#FFFFFF' }}>
                        {category?.name}
                      </Text>
                      <Text style={{ color: '#9CA3AF' }}>
                        {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                      </Text>
                    </View>
                    <View style={{ width: '100%', backgroundColor: '#374151', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                      <View 
                        style={{ 
                          height: '100%',
                          borderRadius: 4,
                          backgroundColor: percentage > 100 ? '#EF4444' : percentage > 80 ? '#F59E0B' : '#10B981',
                          width: `${Math.min(percentage, 100)}%`
                        }}
                      />
                    </View>
                    {percentage > 100 && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                        <AlertCircle size={16} color="#F87171" />
                        <Text style={{ color: '#F87171', fontSize: 14, marginLeft: 4 }}>
                          Budget exceeded by {formatCurrency(spent - budget.amount)}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })
            ) : (
              <Text style={{ color: '#9CA3AF', textAlign: 'center' }}>No budgets set for this month</Text>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderTransactions = () => (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
      ListHeaderComponent={
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 24 }}>
          All Transactions
        </Text>
      }
      renderItem={({ item }) => {
        const category = categories.find(c => c.id === item.categoryId);
        const IconComponent = category ? ICON_MAP[category.icon] || DollarSign : DollarSign;
        
        return (
          <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.3)', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#374151' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={{ width: 48, height: 48, borderRadius: 8, backgroundColor: 'rgba(55, 65, 81, 0.5)', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <IconComponent size={24} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '500' }}>{category?.name || 'Uncategorized'}</Text>
                  <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
                    {formatDate(item.date)} • {item.account}
                  </Text>
                  {item.note ? (
                    <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>{item.note}</Text>
                  ) : null}
                </View>
              </View>
              
              <View style={{ alignItems: 'flex-end' }}>
                <Text 
                  style={{ 
                    fontSize: 18, 
                    fontWeight: 'bold',
                    color: item.type === 'income' ? '#10B981' : '#EF4444'
                  }}
                >
                  {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <TouchableOpacity 
                    onPress={() => {
                      setEditingTransaction(item);
                      setFormData({
                        amount: item.amount.toString(),
                        type: item.type,
                        categoryId: item.categoryId,
                        date: new Date(item.date).toISOString().split('T')[0],
                        account: item.account,
                        note: item.note
                      });
                      setShowAddModal(true);
                    }}
                    style={{ padding: 8, backgroundColor: 'rgba(59, 130, 246, 0.2)', borderRadius: 8 }}
                    activeOpacity={0.7}
                  >
                    <Edit2 size={16} color="#60A5FA" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => handleDeleteTransaction(item.id)}
                    style={{ padding: 8, backgroundColor: 'rgba(239, 68, 68, 0.2)', borderRadius: 8 }}
                    activeOpacity={0.7}
                  >
                    <Trash2 size={16} color="#F87171" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        );
      }}
    />
  );

  const renderBudget = () => (
    <ScrollView 
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
    >
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 24 }}>
        Budget Management
      </Text>
      
      {budgets.map((budget) => {
        const category = categories.find(c => c.id === budget.categoryId);
        const spent = transactions
          .filter(t => t.categoryId === budget.categoryId && t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        const percentage = (spent / budget.amount) * 100;
        const remaining = budget.amount - spent;
        const IconComponent = category ? ICON_MAP[category.icon] || DollarSign : DollarSign;
        
        return (
          <View key={budget.id} style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: '#374151' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: 'rgba(55, 65, 81, 0.5)', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <IconComponent size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={{ color: '#FFFFFF', fontWeight: '500' }}>{category?.name}</Text>
                  <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Monthly Budget</Text>
                </View>
              </View>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}>{formatCurrency(budget.amount)}</Text>
            </View>
            
            <View style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ color: '#9CA3AF' }}>Spent: {formatCurrency(spent)}</Text>
                <Text style={{ color: '#9CA3AF' }}>Remaining: {formatCurrency(Math.max(0, remaining))}</Text>
              </View>
              <View style={{ width: '100%', backgroundColor: '#374151', height: 12, borderRadius: 6, overflow: 'hidden' }}>
                <View 
                  style={{ 
                    height: '100%',
                    borderRadius: 6,
                    backgroundColor: percentage > 100 ? '#EF4444' : percentage > 80 ? '#F59E0B' : '#10B981',
                    width: `${Math.min(percentage, 100)}%`
                  }}
                />
              </View>
            </View>
            
            {percentage > 100 ? (
              <View style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', borderRadius: 8, padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <AlertCircle size={16} color="#F87171" />
                  <Text style={{ color: '#F87171', marginLeft: 8 }}>
                    Budget exceeded by {formatCurrency(spent - budget.amount)}
                  </Text>
                </View>
              </View>
            ) : percentage > 80 ? (
              <View style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', borderRadius: 8, padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <AlertCircle size={16} color="#FBBF24" />
                  <Text style={{ color: '#F59E0B', marginLeft: 8 }}>Close to budget limit</Text>
                </View>
              </View>
            ) : (
              <View style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', borderRadius: 8, padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Check size={16} color="#34D399" />
                  <Text style={{ color: '#34D399', marginLeft: 8 }}>Within budget</Text>
                </View>
              </View>
            )}
          </View>
        );
      })}
      
      {budgets.length === 0 && (
        <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: '#374151' }}>
          <Wallet size={48} color="#6B7280" />
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '500', marginTop: 16 }}>No Budgets Set</Text>
          <Text style={{ color: '#9CA3AF', textAlign: 'center', marginTop: 8 }}>
            Set up budgets to track your spending and save more money
          </Text>
          <TouchableOpacity 
            style={{ backgroundColor: '#3B82F6', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 24 }}
            activeOpacity={0.8}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '500' }}>Create Budget</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'transactions':
        return renderTransactions();
      case 'budget':
        return renderBudget();
      default:
        return renderOverview();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#111827' }}>
      <StatusBar barStyle="light-content" />
      
      <View style={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#FFFFFF' }}>
          Finance Dashboard
        </Text>
        <Text style={{ color: '#9CA3AF', marginTop: 4, fontSize: 14 }}>
          Track your income, expenses, and savings
        </Text>
      </View>

      <View style={{ 
        flexDirection: 'row', 
        paddingHorizontal: 16, 
        marginBottom: 20,
        gap: 8
      }}>
        {['overview', 'transactions', 'budget'].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab as any)}
            style={[
              { 
                flex: 1, 
                paddingVertical: 14, 
                borderRadius: 12,
              },
              activeTab === tab ? 
              { backgroundColor: '#3B82F6' } : 
              { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
            ]}
            activeOpacity={0.8}
          >
            <Text 
              style={[
                { 
                  textAlign: 'center', 
                  fontWeight: '600',
                  fontSize: 14
                },
                activeTab === tab ? { color: '#FFFFFF' } : { color: '#9CA3AF' }
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flex: 1 }}>
        {renderContent()}
      </View>

      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        style={{
          position: 'absolute',
          bottom: height * 0.1,
          right: 20,
          width: 60,
          height: 60,
          backgroundColor: '#3B82F6',
          borderRadius: 30,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 8,
          zIndex: 1000,
        }}
        activeOpacity={0.9}
      >
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          resetForm();
          setShowAddModal(false);
        }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }}>
          <Animated.View 
            style={{ 
              transform: [{ translateY: slideAnim }],
              backgroundColor: '#1F2937',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
              maxHeight: '90%'
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' }}>
                {editingTransaction ? 'Edit' : 'Add'} Transaction
              </Text>
              <TouchableOpacity 
                onPress={() => {
                  resetForm();
                  setShowAddModal(false);
                }}
                style={{ padding: 8 }}
                activeOpacity={0.7}
              >
                <X size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: Platform.OS === 'ios' ? 40 : 30 }}
            >
              <View style={{ marginBottom: 24 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Amount</Text>
                <TextInput
                  value={formData.amount}
                  onChangeText={(text) => setFormData({ ...formData, amount: text })}
                  placeholder="0.00"
                  placeholderTextColor="#6B7280"
                  keyboardType="numeric"
                  style={{ 
                    backgroundColor: 'rgba(31, 41, 55, 0.5)',
                    borderWidth: 1,
                    borderColor: '#374151',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 16,
                    fontSize: 32,
                    fontWeight: 'bold',
                    color: '#FFFFFF'
                  }}
                />
              </View>

              <View style={{ marginBottom: 24 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Type</Text>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => setFormData({ ...formData, type: 'expense' })}
                    style={[
                      { flex: 1, paddingVertical: 16, borderRadius: 12 },
                      formData.type === 'expense' ? 
                      { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)' } : 
                      { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text 
                      style={[
                        { textAlign: 'center', fontWeight: '600', fontSize: 16 },
                        formData.type === 'expense' ? { color: '#F87171' } : { color: '#9CA3AF' }
                      ]}
                    >
                      Expense
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setFormData({ ...formData, type: 'income' })}
                    style={[
                      { flex: 1, paddingVertical: 16, borderRadius: 12 },
                      formData.type === 'income' ? 
                      { backgroundColor: 'rgba(16, 185, 129, 0.2)', borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' } : 
                      { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text 
                      style={[
                        { textAlign: 'center', fontWeight: '600', fontSize: 16 },
                        formData.type === 'income' ? { color: '#34D399' } : { color: '#9CA3AF' }
                      ]}
                    >
                      Income
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ color: '#9CA3AF', fontSize: 14 }}>Category</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setShowAddModal(false);
                      setTimeout(() => setShowCategoryModal(true), 300);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ color: '#60A5FA', fontSize: 14 }}>+ Custom Category</Text>
                  </TouchableOpacity>
                </View>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  {categories
                    .filter(c => c.type === formData.type)
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 10)
                    .map(category => {
                      const IconComponent = ICON_MAP[category.icon] || DollarSign;
                      return (
                        <TouchableOpacity
                          key={category.id}
                          onPress={() => setFormData({ ...formData, categoryId: category.id })}
                          style={[
                            { 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              padding: 12, 
                              borderRadius: 12, 
                              marginHorizontal: 4,
                              minWidth: 80,
                              height: 90
                            },
                            formData.categoryId === category.id ? 
                            { backgroundColor: 'rgba(59, 130, 246, 0.2)', borderWidth: 1, borderColor: 'rgba(59, 130, 246, 0.3)' } : 
                            { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                          ]}
                          activeOpacity={0.7}
                        >
                          <IconComponent size={24} color="#FFFFFF" />
                          <Text style={{ color: '#FFFFFF', fontSize: 12, textAlign: 'center', marginTop: 8 }} numberOfLines={2}>
                            {category.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                </ScrollView>
              </View>

              <View style={{ flexDirection: 'row', gap: 16, marginBottom: 24 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Date</Text>
                  <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderWidth: 1, borderColor: '#374151', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
                    <TextInput
                      value={formData.date}
                      onChangeText={(text) => setFormData({ ...formData, date: text })}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#6B7280"
                      style={{ color: '#FFFFFF', fontSize: 16 }}
                    />
                  </View>
                </View>
                
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Account</Text>
                  <View style={{ backgroundColor: 'rgba(31, 41, 55, 0.5)', borderWidth: 1, borderColor: '#374151', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {ACCOUNTS.map(account => (
                        <TouchableOpacity
                          key={account}
                          onPress={() => setFormData({ ...formData, account })}
                          style={[
                            { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginHorizontal: 4 },
                            formData.account === account ? { backgroundColor: '#3B82F6' } : { backgroundColor: '#374151' }
                          ]}
                          activeOpacity={0.7}
                        >
                          <Text style={{ color: '#FFFFFF', fontSize: 14 }}>{account}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </View>

              <View style={{ marginBottom: 32 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Note (Optional)</Text>
                <TextInput
                  value={formData.note}
                  onChangeText={(text) => setFormData({ ...formData, note: text })}
                  placeholder="Add a note..."
                  placeholderTextColor="#6B7280"
                  multiline
                  style={{ 
                    backgroundColor: 'rgba(31, 41, 55, 0.5)',
                    borderWidth: 1,
                    borderColor: '#374151',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: '#FFFFFF',
                    minHeight: 100,
                    textAlignVertical: 'top',
                    fontSize: 16
                  }}
                />
              </View>

              <TouchableOpacity
                onPress={handleAddTransaction}
                disabled={!formData.amount || !formData.categoryId}
                style={[
                  { 
                    backgroundColor: '#3B82F6',
                    paddingVertical: 18,
                    borderRadius: 12,
                    marginBottom: Platform.OS === 'ios' ? 30 : 20,
                    marginTop: 8
                  },
                  (!formData.amount || !formData.categoryId) && { opacity: 0.5 }
                ]}
                activeOpacity={0.9}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600', textAlign: 'center', fontSize: 16 }}>
                  {editingTransaction ? 'Update' : 'Save'} Transaction
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }}>
          <Animated.View 
            style={{ 
              transform: [{ translateY: slideAnim }],
              backgroundColor: '#1F2937',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
              maxHeight: '90%'
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' }}>Add Custom Category</Text>
              <TouchableOpacity 
                onPress={() => setShowCategoryModal(false)}
                style={{ padding: 8 }}
                activeOpacity={0.7}
              >
                <X size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: Platform.OS === 'ios' ? 40 : 30 }}
            >
              <View style={{ marginBottom: 24 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Category Name</Text>
                <TextInput
                  value={categoryForm.name}
                  onChangeText={(text) => setCategoryForm({ ...categoryForm, name: text })}
                  placeholder="e.g., Hostel, Gym, Course"
                  placeholderTextColor="#6B7280"
                  style={{ 
                    backgroundColor: 'rgba(31, 41, 55, 0.5)',
                    borderWidth: 1,
                    borderColor: '#374151',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: '#FFFFFF',
                    fontSize: 16
                  }}
                />
              </View>

              <View style={{ marginBottom: 24 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Type</Text>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => setCategoryForm({ ...categoryForm, type: 'expense' })}
                    style={[
                      { flex: 1, paddingVertical: 16, borderRadius: 12 },
                      categoryForm.type === 'expense' ? 
                      { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)' } : 
                      { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text 
                      style={[
                        { textAlign: 'center', fontWeight: '600', fontSize: 16 },
                        categoryForm.type === 'expense' ? { color: '#F87171' } : { color: '#9CA3AF' }
                      ]}
                    >
                      Expense
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setCategoryForm({ ...categoryForm, type: 'income' })}
                    style={[
                      { flex: 1, paddingVertical: 16, borderRadius: 12 },
                      categoryForm.type === 'income' ? 
                      { backgroundColor: 'rgba(16, 185, 129, 0.2)', borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' } : 
                      { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text 
                      style={[
                        { textAlign: 'center', fontWeight: '600', fontSize: 16 },
                        categoryForm.type === 'income' ? { color: '#34D399' } : { color: '#9CA3AF' }
                      ]}
                    >
                      Income
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ marginBottom: 32 }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14, marginBottom: 8 }}>Icon</Text>
                
                <View style={{ alignItems: 'center', padding: 24, backgroundColor: 'rgba(31, 41, 55, 0.3)', borderRadius: 16, marginBottom: 16 }}>
                  {(() => {
                    const IconComponent = ICON_MAP[categoryForm.icon] || DollarSign;
                    return <IconComponent size={48} color="#FFFFFF" />;
                  })()}
                </View>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                  {ICON_OPTIONS.map(icon => {
                    const IconComponent = ICON_MAP[icon.value] || DollarSign;
                    return (
                      <TouchableOpacity
                        key={icon.value}
                        onPress={() => setCategoryForm({ ...categoryForm, icon: icon.value })}
                        style={[
                          { 
                            width: 64, 
                            height: 64, 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            borderRadius: 12
                          },
                          categoryForm.icon === icon.value ? 
                          { backgroundColor: 'rgba(59, 130, 246, 0.2)', borderWidth: 2, borderColor: '#3B82F6' } : 
                          { backgroundColor: 'rgba(31, 41, 55, 0.5)' }
                        ]}
                        activeOpacity={0.7}
                      >
                        <IconComponent size={24} color="#FFFFFF" />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <TouchableOpacity
                onPress={handleAddCategory}
                disabled={!categoryForm.name.trim()}
                style={[
                  { 
                    backgroundColor: '#10B981',
                    paddingVertical: 18,
                    borderRadius: 12,
                    marginBottom: Platform.OS === 'ios' ? 30 : 20,
                    marginTop: 8
                  },
                  !categoryForm.name.trim() && { opacity: 0.5 }
                ]}
                activeOpacity={0.9}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600', textAlign: 'center', fontSize: 16 }}>
                  Create Category
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      {expenses > income && (
        <Animated.View 
          style={{ 
            opacity: fadeAnim,
            position: 'absolute',
            top: Platform.OS === 'ios' ? 50 : 30,
            left: 16,
            right: 16,
            backgroundColor: 'rgba(239, 68, 68, 0.2)',
            borderWidth: 1,
            borderColor: 'rgba(239, 68, 68, 0.3)',
            borderRadius: 12,
            padding: 16,
            zIndex: 999,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <AlertCircle size={20} color="#F87171" />
            <View style={{ marginLeft: 12 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Budget Alert</Text>
              <Text style={{ color: '#D1D5DB', fontSize: 14 }}>Expenses exceed income this month</Text>
            </View>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}