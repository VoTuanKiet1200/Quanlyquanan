using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text;

namespace QuanLyQuanAn.API.Services
{
    public class VnPayLibrary
    {
        public const string VERSION = "2.1.0";

        private readonly SortedList<string, string> _requestData =
            new(new VnPayCompare());

        private readonly SortedList<string, string> _responseData =
            new(new VnPayCompare());

        public void AddRequestData(string key, string value)
        {
            if (!string.IsNullOrWhiteSpace(value))
            {
                _requestData[key] = value;
            }
        }

        public void AddResponseData(string key, string value)
        {
            if (!string.IsNullOrWhiteSpace(value))
            {
                _responseData[key] = value;
            }
        }

        public string GetResponseData(string key)
        {
            return _responseData.TryGetValue(key, out var value)
                ? value
                : string.Empty;
        }

        #region Create Payment Url

        public string CreateRequestUrl(string baseUrl, string hashSecret)
        {
            var data = new StringBuilder();

            foreach (var item in _requestData)
            {
                if (!string.IsNullOrEmpty(item.Value))
                {
                    data.Append(WebUtility.UrlEncode(item.Key));
                    data.Append('=');
                    data.Append(WebUtility.UrlEncode(item.Value));
                    data.Append('&');
                }
            }

            if (data.Length > 0)
            {
                data.Length--;
            }

            var queryString = data.ToString();

            var secureHash = HmacSHA512(hashSecret, queryString);

            return $"{baseUrl}?{queryString}&vnp_SecureHash={secureHash}";
        }

        #endregion

        #region Validate

        public bool ValidateSignature(string inputHash, string secretKey)
        {
            var rawData = GetResponseData();

            var checksum = HmacSHA512(secretKey, rawData);

            return checksum.Equals(inputHash,
                StringComparison.InvariantCultureIgnoreCase);
        }

        private string GetResponseData()
        {
            if (_responseData.ContainsKey("vnp_SecureHash"))
                _responseData.Remove("vnp_SecureHash");

            if (_responseData.ContainsKey("vnp_SecureHashType"))
                _responseData.Remove("vnp_SecureHashType");

            var data = new StringBuilder();

            foreach (var item in _responseData)
            {
                if (!string.IsNullOrEmpty(item.Value))
                {
                    data.Append(WebUtility.UrlEncode(item.Key));
                    data.Append('=');
                    data.Append(WebUtility.UrlEncode(item.Value));
                    data.Append('&');
                }
            }

            if (data.Length > 0)
            {
                data.Length--;
            }

            return data.ToString();
        }
                #endregion

        #region HMAC

        public static string HmacSHA512(string key, string inputData)
        {
            var hash = new StringBuilder();

            byte[] keyBytes = Encoding.UTF8.GetBytes(key);
            byte[] inputBytes = Encoding.UTF8.GetBytes(inputData);

            using (var hmac = new HMACSHA512(keyBytes))
            {
                byte[] hashValue = hmac.ComputeHash(inputBytes);

                foreach (var b in hashValue)
                {
                    hash.Append(b.ToString("x2"));
                }
            }

            return hash.ToString();
        }

        #endregion
    }

    public class VnPayCompare : IComparer<string>
    {
        public int Compare(string? x, string? y)
        {
            if (ReferenceEquals(x, y)) return 0;
            if (x is null) return -1;
            if (y is null) return 1;

            return CompareInfo
                .GetCompareInfo("en-US")
                .Compare(x, y, CompareOptions.Ordinal);
        }
    }
}