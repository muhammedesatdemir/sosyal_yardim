from rest_framework import serializers  # type: ignore
from django.contrib.auth import authenticate  # type: ignore
from django.contrib.auth.password_validation import validate_password  # type: ignore
from django.core.exceptions import ValidationError  # type: ignore
from .models import User, validate_phone_number
from rest_framework_simplejwt.tokens import RefreshToken  # type: ignore

class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Kullanıcı kayıt serializer'ı
    """
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )
    
    class Meta:
        model = User
        fields = [
            'email', 'first_name', 'last_name', 'role',
            'phone_number', 'address', 'date_of_birth',
            'password', 'password_confirm'
        ]
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def validate_phone_number(self, value):
        """
        Telefon numarası validasyonu
        """
        if value:
            try:
                validate_phone_number(value)
            except ValidationError as e:
                raise serializers.ValidationError(str(e))
        return value
    
    def validate(self, attrs):
        """
        Şifre eşleşmesini kontrol eder
        """
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Şifreler eşleşmiyor.")
        return attrs
    
    def create(self, validated_data):
        """
        Yeni kullanıcı oluşturur
        """
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        
        return user

class UserLoginSerializer(serializers.Serializer):
    """
    Kullanıcı giriş serializer'ı
    """
    email = serializers.EmailField()
    password = serializers.CharField(
        style={'input_type': 'password'},
        write_only=True
    )
    
    def validate(self, attrs):
        """
        Kullanıcı bilgilerini doğrular
        """
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                username=email,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError(
                    'E-posta veya şifre hatalı.'
                )
            
            if not user.is_active:
                raise serializers.ValidationError(
                    'Kullanıcı hesabı devre dışı bırakılmış.'
                )
            
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError(
                'E-posta ve şifre gereklidir.'
            )

class UserProfileSerializer(serializers.ModelSerializer):
    """
    Kullanıcı profil serializer'ı
    """
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'phone_number', 'address', 'date_of_birth',
            'is_active', 'is_verified', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'email', 'role', 'is_active', 'is_verified',
            'created_at', 'updated_at'
        ]
    
    def validate_phone_number(self, value):
        """
        Telefon numarası validasyonu
        """
        if value:
            try:
                validate_phone_number(value)
            except ValidationError as e:
                raise serializers.ValidationError(str(e))
        return value

class ChangePasswordSerializer(serializers.Serializer):
    """
    Şifre değiştirme serializer'ı
    """
    current_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    
    def validate_current_password(self, value):
        """
        Mevcut şifreyi doğrular
        """
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Mevcut şifreniz hatalı.")
        return value
    
    def update(self, instance, validated_data):
        """
        Yeni şifreyi günceller ve kaydeder
        """
        instance.set_password(validated_data['new_password'])
        instance.save()
        return instance
    
    def save(self, **kwargs):
        """
        'save' metodunu override ederek 'update' metodunu çağır
        """
        # Gelen veriden ve mevcut kullanıcıdan bir 'instance' oluştur
        # Bu, serializer'ın update metodunu çağırması için gereklidir
        self.instance = self.context['request'].user
        
        # Validasyonu geçen verilerle update metodunu çağır
        return self.update(self.instance, self.validated_data)


class UserLogoutSerializer(serializers.Serializer):
    """
    Kullanıcı çıkış serializer'ı
    """
    refresh = serializers.CharField()
    
    def validate(self, attrs):
        self.token = attrs['refresh']
        return attrs
    
    def save(self, **kwargs):
        try:
            RefreshToken(self.token).blacklist()
        except Exception as e:
            raise serializers.ValidationError('Geçersiz token.') 